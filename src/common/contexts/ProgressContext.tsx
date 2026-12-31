import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import type { ProgressData, ChapterProgressData } from "../types/progress";
import { makeChapterKey } from "../types/progress";

const STORAGE_KEY = "agribooks_progress";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeProgress(raw: unknown): ProgressData {
  if (!isRecord(raw) || !isRecord(raw.chapters)) {
    return { chapters: {}, lastVisited: null };
  }

  const chapters: Record<string, ChapterProgressData> = {};
  for (const [key, value] of Object.entries(raw.chapters)) {
    if (!key || !isRecord(value)) continue;
    chapters[key] = {
      visited: typeof value.visited === "boolean" ? value.visited : false,
      completed: typeof value.completed === "boolean" ? value.completed : false,
      lastVisit:
        typeof value.lastVisit === "number" && Number.isFinite(value.lastVisit)
          ? value.lastVisit
          : 0,
    };
  }

  let lastVisited: ProgressData["lastVisited"] = null;
  if (
    isRecord(raw.lastVisited) &&
    typeof raw.lastVisited.bookId === "string" &&
    typeof raw.lastVisited.chapterId === "string"
  ) {
    lastVisited = {
      bookId: raw.lastVisited.bookId,
      chapterId: raw.lastVisited.chapterId,
    };
  }

  return { chapters, lastVisited };
}

function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return sanitizeProgress(JSON.parse(raw));
  } catch {
    /* corrupted or unavailable storage falls back to empty progress */
  }
  return { chapters: {}, lastVisited: null };
}

function saveProgress(data: ProgressData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* localStorage might be full or unavailable */
  }
}

interface ProgressContextValue {
  lastVisited: ProgressData["lastVisited"];
  markVisited: (bookId: string, chapterId: string) => void;
  toggleCompleted: (bookId: string, chapterId: string) => void;
  isCompleted: (bookId: string, chapterId: string) => boolean;
  isVisited: (bookId: string, chapterId: string) => boolean;
  getCompletedCount: () => number;
  getVisitedCount: () => number;
  getChapterProgress: (bookId: string, chapterId: string) => ChapterProgressData | undefined;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProgressData>(loadProgress);

  useEffect(() => {
    saveProgress(data);
  }, [data]);

  const markVisited = useCallback((bookId: string, chapterId: string) => {
    setData((prev) => {
      const key = makeChapterKey(bookId, chapterId);
      const existing = prev.chapters[key];
      return {
        ...prev,
        chapters: {
          ...prev.chapters,
          [key]: {
            visited: true,
            completed: existing?.completed ?? false,
            lastVisit: Date.now(),
          },
        },
        lastVisited: { bookId, chapterId },
      };
    });
  }, []);

  const toggleCompleted = useCallback((bookId: string, chapterId: string) => {
    setData((prev) => {
      const key = makeChapterKey(bookId, chapterId);
      const existing = prev.chapters[key];
      return {
        ...prev,
        chapters: {
          ...prev.chapters,
          [key]: {
            visited: existing?.visited ?? true,
            completed: !(existing?.completed ?? false),
            lastVisit: existing?.lastVisit ?? Date.now(),
          },
        },
      };
    });
  }, []);

  const isCompleted = useCallback(
    (bookId: string, chapterId: string) => {
      return data.chapters[makeChapterKey(bookId, chapterId)]?.completed ?? false;
    },
    [data],
  );

  const isVisited = useCallback(
    (bookId: string, chapterId: string) => {
      return data.chapters[makeChapterKey(bookId, chapterId)]?.visited ?? false;
    },
    [data],
  );

  const getCompletedCount = useCallback(() => {
    return Object.values(data.chapters).filter((c) => c.completed).length;
  }, [data]);

  const getVisitedCount = useCallback(() => {
    return Object.values(data.chapters).filter((c) => c.visited).length;
  }, [data]);

  const getChapterProgress = useCallback(
    (bookId: string, chapterId: string) => {
      return data.chapters[makeChapterKey(bookId, chapterId)];
    },
    [data],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      lastVisited: data.lastVisited,
      markVisited,
      toggleCompleted,
      isCompleted,
      isVisited,
      getCompletedCount,
      getVisitedCount,
      getChapterProgress,
    }),
    [
      data.lastVisited,
      markVisited,
      toggleCompleted,
      isCompleted,
      isVisited,
      getCompletedCount,
      getVisitedCount,
      getChapterProgress,
    ],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook is co-located with its provider
export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
