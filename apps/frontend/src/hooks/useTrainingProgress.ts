'use client';

import { useCallback, useEffect, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TrainingProgress {
  watched: string[];             // IDs das aulas concluídas (Array para serialização)
  lastOpenedId: string | null;
  lastOpenedAt: number | null;
}

const STORAGE_KEY = 'auton:training-progress:v1';

const EMPTY: TrainingProgress = {
  watched: [],
  lastOpenedId: null,
  lastOpenedAt: null,
};

// ─── Storage helpers ──────────────────────────────────────────────────────────

function readStorage(): TrainingProgress {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    return {
      watched: Array.isArray(parsed?.watched) ? parsed.watched : [],
      lastOpenedId: typeof parsed?.lastOpenedId === 'string' ? parsed.lastOpenedId : null,
      lastOpenedAt: typeof parsed?.lastOpenedAt === 'number' ? parsed.lastOpenedAt : null,
    };
  } catch {
    return EMPTY;
  }
}

function writeStorage(p: TrainingProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // silently ignore quota errors
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseTrainingProgressReturn {
  progress: TrainingProgress;
  isWatched: (id: string) => boolean;
  markWatched: (id: string) => void;
  unmarkWatched: (id: string) => void;
  toggleWatched: (id: string) => void;
  markOpened: (id: string) => void;
  resetProgress: () => void;
  /** número total de aulas concluídas */
  totalWatched: number;
  /** true se localStorage já foi lido (evita flash de estado vazio) */
  hydrated: boolean;
}

export function useTrainingProgress(): UseTrainingProgressReturn {
  const [progress, setProgress] = useState<TrainingProgress>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  // Hidrata do localStorage no mount
  useEffect(() => {
    setProgress(readStorage());
    setHydrated(true);
  }, []);

  // Persiste sempre que progress mudar (mas só após hidratação para evitar overwrite)
  useEffect(() => {
    if (!hydrated) return;
    writeStorage(progress);
  }, [progress, hydrated]);

  const isWatched = useCallback(
    (id: string) => progress.watched.includes(id),
    [progress.watched],
  );

  const markWatched = useCallback((id: string) => {
    setProgress((prev) => {
      if (prev.watched.includes(id)) return prev;
      return { ...prev, watched: [...prev.watched, id] };
    });
  }, []);

  const unmarkWatched = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      watched: prev.watched.filter((w) => w !== id),
    }));
  }, []);

  const toggleWatched = useCallback((id: string) => {
    setProgress((prev) => {
      const has = prev.watched.includes(id);
      return {
        ...prev,
        watched: has ? prev.watched.filter((w) => w !== id) : [...prev.watched, id],
      };
    });
  }, []);

  const markOpened = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      lastOpenedId: id,
      lastOpenedAt: Date.now(),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(EMPTY);
  }, []);

  return {
    progress,
    isWatched,
    markWatched,
    unmarkWatched,
    toggleWatched,
    markOpened,
    resetProgress,
    totalWatched: progress.watched.length,
    hydrated,
  };
}
