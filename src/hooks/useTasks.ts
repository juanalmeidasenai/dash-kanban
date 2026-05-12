import { useState, useEffect, useCallback } from 'react';
import {
  collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc,
  query, where, orderBy, addDoc, getDocs, writeBatch,
} from 'firebase/firestore';
import { db, IS_FIREBASE_CONFIGURED } from '../lib/firebase';
import { localStore } from '../lib/localStore';
import { Task, Comment, FilterState } from '../types';
import { v4 as uuidv4 } from 'uuid';

// ── Local (localStorage) implementations ─────────────────────────────────────

function useTasksLocal(columnIds: string[]) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (columnIds.length === 0) return;
    const seeded = localStore.seedTasksIfEmpty(columnIds);
    setTasks(seeded);
    setLoading(false);
  }, [columnIds.join(',')]);

  const addTask = useCallback(async (task: Omit<Task, 'id'>) => {
    const newTask: Task = { ...task, id: uuidv4() };
    const all = [...localStore.getTasks(), newTask];
    localStore.saveTasks(all);
    setTasks(all);
    return newTask.id;
  }, []);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
    const all = localStore.getTasks().map((t) => (t.id === taskId ? { ...t, ...updates } : t));
    localStore.saveTasks(all);
    setTasks(all);
  }, []);

  const deleteTask = useCallback(async (taskId: string) => {
    const all = localStore.getTasks().filter((t) => t.id !== taskId);
    localStore.saveTasks(all);
    setTasks(all);
    const comments = localStore.getComments().filter((c) => c.taskId !== taskId);
    localStore.saveComments(comments);
  }, []);

  const moveTask = useCallback(async (taskId: string, newColumnId: string, newOrder: number) => {
    const all = localStore.getTasks().map((t) =>
      t.id === taskId ? { ...t, columnId: newColumnId, order: newOrder } : t
    );
    localStore.saveTasks(all);
    setTasks(all);
  }, []);

  const filterTasks = useCallback(
    (filters: FilterState): Task[] => {
      return tasks.filter((task) => {
        if (
          filters.search &&
          !task.title.toLowerCase().includes(filters.search.toLowerCase()) &&
          !task.assignee.toLowerCase().includes(filters.search.toLowerCase())
        ) return false;
        if (filters.priority && task.priority !== filters.priority) return false;
        if (filters.assignee && task.assignee !== filters.assignee) return false;
        if (filters.label && !task.labels.some((l) => l.text === filters.label)) return false;
        return true;
      });
    },
    [tasks]
  );

  return { tasks, loading, addTask, updateTask, deleteTask, moveTask, filterTasks };
}

function useCommentsLocal(taskId: string) {
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    if (!taskId) return;
    const all = localStore.getComments().filter((c) => c.taskId === taskId);
    setComments(all.sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
  }, [taskId]);

  const addComment = useCallback(
    async (_taskId: string, boardId: string, authorId: string, authorName: string, text: string) => {
      const newComment: Comment = {
        id: uuidv4(), taskId: _taskId, boardId, authorId, authorName, text,
        createdAt: new Date().toISOString(),
      };
      const all = [...localStore.getComments(), newComment];
      localStore.saveComments(all);
      setComments(all.filter((c) => c.taskId === _taskId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
      // Update comment count on task
      const tasks = localStore.getTasks().map((t) =>
        t.id === _taskId ? { ...t, commentCount: t.commentCount + 1 } : t
      );
      localStore.saveTasks(tasks);
    },
    []
  );

  const deleteComment = useCallback(async (commentId: string, _taskId: string) => {
    const all = localStore.getComments().filter((c) => c.id !== commentId);
    localStore.saveComments(all);
    setComments(all.filter((c) => c.taskId === _taskId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
    const tasks = localStore.getTasks().map((t) =>
      t.id === _taskId ? { ...t, commentCount: Math.max(0, t.commentCount - 1) } : t
    );
    localStore.saveTasks(tasks);
  }, []);

  return { comments, addComment, deleteComment };
}

// ── Firebase implementations ──────────────────────────────────────────────────

function useTasksFirebase(boardId: string, columnIds: string[]) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (!boardId || columnIds.length === 0) return;
    const q = query(collection(db, 'tasks'), where('boardId', '==', boardId));
    const unsubscribe = onSnapshot(q, async (snap) => {
      const fetched: Task[] = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Task));
      setTasks(fetched);
      setLoading(false);
      if (fetched.length === 0 && !seeded && columnIds.length >= 5) {
        setSeeded(true);
        const sampleTasks = localStore.seedTasksIfEmpty(columnIds);
        const batch = writeBatch(db);
        sampleTasks.forEach((task) => {
          const ref = doc(collection(db, 'tasks'));
          const { id: _id, ...rest } = task;
          batch.set(ref, { ...rest, boardId });
        });
        await batch.commit();
      }
    });
    return () => unsubscribe();
  }, [boardId, columnIds.join(',')]);

  const addTask = useCallback(async (task: Omit<Task, 'id'>) => {
    const ref = doc(collection(db, 'tasks'));
    await setDoc(ref, task);
    return ref.id;
  }, []);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
    await updateDoc(doc(db, 'tasks', taskId), updates as Record<string, unknown>);
  }, []);

  const deleteTask = useCallback(async (taskId: string) => {
    await deleteDoc(doc(db, 'tasks', taskId));
    const batch = writeBatch(db);
    const snap = await getDocs(query(collection(db, 'comments'), where('taskId', '==', taskId)));
    snap.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }, []);

  const moveTask = useCallback(async (taskId: string, newColumnId: string, newOrder: number) => {
    await updateDoc(doc(db, 'tasks', taskId), { columnId: newColumnId, order: newOrder });
  }, []);

  const filterTasks = useCallback(
    (filters: FilterState): Task[] => {
      return tasks.filter((task) => {
        if (
          filters.search &&
          !task.title.toLowerCase().includes(filters.search.toLowerCase()) &&
          !task.assignee.toLowerCase().includes(filters.search.toLowerCase())
        ) return false;
        if (filters.priority && task.priority !== filters.priority) return false;
        if (filters.assignee && task.assignee !== filters.assignee) return false;
        if (filters.label && !task.labels.some((l) => l.text === filters.label)) return false;
        return true;
      });
    },
    [tasks]
  );

  return { tasks, loading, addTask, updateTask, deleteTask, moveTask, filterTasks };
}

function useCommentsFirebase(taskId: string) {
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    if (!taskId) return;
    const q = query(
      collection(db, 'comments'),
      where('taskId', '==', taskId),
      orderBy('createdAt', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snap) => {
      setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Comment)));
    });
    return () => unsubscribe();
  }, [taskId]);

  const addComment = useCallback(
    async (taskId: string, boardId: string, authorId: string, authorName: string, text: string) => {
      await addDoc(collection(db, 'comments'), {
        taskId, boardId, authorId, authorName, text,
        createdAt: new Date().toISOString(),
      });
      const snap = await getDocs(query(collection(db, 'comments'), where('taskId', '==', taskId)));
      await updateDoc(doc(db, 'tasks', taskId), { commentCount: snap.size + 1 });
    },
    []
  );

  const deleteComment = useCallback(async (commentId: string, taskId: string) => {
    await deleteDoc(doc(db, 'comments', commentId));
    const snap = await getDocs(query(collection(db, 'comments'), where('taskId', '==', taskId)));
    await updateDoc(doc(db, 'tasks', taskId), { commentCount: Math.max(0, snap.size - 1) });
  }, []);

  return { comments, addComment, deleteComment };
}

// ── Public API: auto-selects mode ─────────────────────────────────────────────

export function useTasks(boardId: string, columnIds: string[]) {
  const local = useTasksLocal(columnIds);
  const firebase = useTasksFirebase(IS_FIREBASE_CONFIGURED ? boardId : '', IS_FIREBASE_CONFIGURED ? columnIds : []);
  return IS_FIREBASE_CONFIGURED ? firebase : local;
}

export function useComments(taskId: string) {
  const local = useCommentsLocal(IS_FIREBASE_CONFIGURED ? '' : taskId);
  const firebase = useCommentsFirebase(IS_FIREBASE_CONFIGURED ? taskId : '');
  return IS_FIREBASE_CONFIGURED ? firebase : local;
}
