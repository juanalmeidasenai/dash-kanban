import { useState, useEffect, useCallback } from 'react';
import {
  collection, doc, onSnapshot, setDoc, updateDoc, query, where, getDocs, writeBatch,
} from 'firebase/firestore';
import { db, IS_FIREBASE_CONFIGURED } from '../lib/firebase';
import { localStore } from '../lib/localStore';
import { Board, Column, DEFAULT_COLUMNS } from '../types';
import { v4 as uuidv4 } from 'uuid';

const LEGACY_BOARD_ID = 'main-board';

export function useBoard(boardId: string | null) {
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!IS_FIREBASE_CONFIGURED) {
      const localBoard = localStore.getBoard();
      setBoard(localBoard);
      setLoading(false);
      return;
    }

    if (!boardId) {
      setBoard(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const boardRef = doc(db, 'boards', boardId);
    const unsubscribe = onSnapshot(
      boardRef,
      async (snap) => {
        if (snap.exists()) {
          setBoard({ id: snap.id, ...snap.data() } as Board);
        } else if (boardId === LEGACY_BOARD_ID) {
          const columns: Column[] = DEFAULT_COLUMNS.map((col) => ({ ...col, id: uuidv4() }));
          const newBoard: Board = {
            id: boardId,
            title: 'Sprint Atual',
            columns,
            createdAt: new Date().toISOString(),
            sprintNumber: 1,
            archived: false,
          };
          await setDoc(boardRef, newBoard);
          setBoard(newBoard);
        } else {
          setBoard(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [boardId]);

  const addColumn = useCallback(
    async (title: string) => {
      if (!board) return;
      const newColumn: Column = {
        id: uuidv4(),
        title,
        color: '#94A3B8',
        order: board.columns.length,
        collapsed: false,
      };
      const updated = { ...board, columns: [...board.columns, newColumn] };
      if (!IS_FIREBASE_CONFIGURED) {
        localStore.saveBoard(updated);
        setBoard(updated);
        return;
      }
      await updateDoc(doc(db, 'boards', board.id), { columns: updated.columns });
    },
    [board]
  );

  const updateColumn = useCallback(
    async (columnId: string, updates: Partial<Column>) => {
      if (!board) return;
      const columns = board.columns.map((col) =>
        col.id === columnId ? { ...col, ...updates } : col
      );
      const updated = { ...board, columns };
      if (!IS_FIREBASE_CONFIGURED) {
        localStore.saveBoard(updated);
        setBoard(updated);
        return;
      }
      await updateDoc(doc(db, 'boards', board.id), { columns });
    },
    [board]
  );

  const deleteColumn = useCallback(
    async (columnId: string) => {
      if (!board) return;
      const columns = board.columns.filter((col) => col.id !== columnId);
      const updated = { ...board, columns };
      if (!IS_FIREBASE_CONFIGURED) {
        localStore.saveBoard(updated);
        setBoard(updated);
        const tasks = localStore.getTasks().filter((t) => t.columnId !== columnId);
        localStore.saveTasks(tasks);
        return;
      }
      await updateDoc(doc(db, 'boards', board.id), { columns });
      const batch = writeBatch(db);
      const snap = await getDocs(
        query(
          collection(db, 'tasks'),
          where('boardId', '==', board.id),
          where('columnId', '==', columnId)
        )
      );
      snap.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    },
    [board]
  );

  const toggleColumnCollapsed = useCallback(
    async (columnId: string) => {
      if (!board) return;
      const col = board.columns.find((c) => c.id === columnId);
      if (!col) return;
      await updateColumn(columnId, { collapsed: !col.collapsed });
    },
    [board, updateColumn]
  );

  return { board, loading, error, addColumn, updateColumn, deleteColumn, toggleColumnCollapsed };
}
