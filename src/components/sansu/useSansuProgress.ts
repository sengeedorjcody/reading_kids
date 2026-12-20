"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "reading_kids_sansu_solved_v1";

export function useSansuProgress() {
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSolvedIds(parsed.filter((x): x is string => typeof x === "string"));
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setLoaded(true);
    }
  }, []);

  const markSolved = useCallback((problemId: string) => {
    setSolvedIds((prev) => {
      if (prev.includes(problemId)) return prev;
      const next = [...prev, problemId];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const resetChapter = useCallback((problemIds: string[]) => {
    setSolvedIds((prev) => {
      const removeSet = new Set(problemIds);
      const next = prev.filter((id) => !removeSet.has(id));
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  return { solvedIds, loaded, markSolved, resetChapter };
}
