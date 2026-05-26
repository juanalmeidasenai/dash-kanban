import { useState, useEffect, useCallback, useRef } from 'react';
import {
  collection, doc, onSnapshot, setDoc, updateDoc, query, orderBy,
} from 'firebase/firestore';
import { db, IS_FIREBASE_CONFIGURED } from '../lib/firebase';
import { Board, Column, DEFAULT_COLUMNS } from '../types';
import { v4 as uuidv4 } from 'uuid';

const LEGACY_BOARD_ID = 'main-board';

function makeColumns(): Column[] {
  return DEFAULT_COLUMNS.map((col) => ({ ...col, id: uuidv4() }));
}

export function useSprints() {
  const [sprints, setSprints] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const migratedRef = useRef(false);

  useEffect(() => {
    if (!IS_FIREBASE_CONFIGURED) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'boards'), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, async (snap) => {
      const list: Board[] = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Board));
      setSprints(list);
      setLoading(false);

      if (migratedRef.current) return;

      const legacy = list.find((b) => b.id === LEGACY_BOARD_ID);
      const hasMigrated = list.some((b) => typeof b.sprintNumber === 'number');

      if (legacy && !hasMigrated && list.length === 1) {
        migratedRef.current = true;
        try {
          await updateDoc(doc(db, 'boards', LEGACY_BOARD_ID), {
            title: 'Sprint Anterior',
            sprintNumber: 1,
            archived: true,
          });
          const newSprintId = uuidv4();
          const newSprint: Board = {
            id: newSprintId,
            title: 'Sprint Atual',
            columns: makeColumns(),
            createdAt: new Date().toISOString(),
            sprintNumber: 2,
            archived: false,
          };
          await setDoc(doc(db, 'boards', newSprintId), newSprint);
        } catch (err) {
          console.error('[useSprints] migration failed:', err);
          migratedRef.current = false;
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const createSprint = useCallback(async (title?: string) => {
    if (!IS_FIREBASE_CONFIGURED) return null;
    const maxNumber = sprints.reduce(
      (max, s) => Math.max(max, s.sprintNumber ?? 0),
      0
    );
    const nextNumber = maxNumber + 1;
    const id = uuidv4();
    const sprint: Board = {
      id,
      title: title?.trim() || `Sprint ${nextNumber}`,
      columns: makeColumns(),
      createdAt: new Date().toISOString(),
      sprintNumber: nextNumber,
      archived: false,
    };
    await setDoc(doc(db, 'boards', id), sprint);
    return id;
  }, [sprints]);

  const renameSprint = useCallback(async (id: string, title: string) => {
    if (!IS_FIREBASE_CONFIGURED) return;
    await updateDoc(doc(db, 'boards', id), { title: title.trim() });
  }, []);

  const archiveSprint = useCallback(async (id: string, archived: boolean) => {
    if (!IS_FIREBASE_CONFIGURED) return;
    await updateDoc(doc(db, 'boards', id), { archived });
  }, []);

  return { sprints, loading, createSprint, renameSprint, archiveSprint };
}
