import { useCallback, useEffect, useRef, useState } from 'react';

/** One line the announcer speaks. id is monotone so the bubble fades in on each change. */
export interface CommentaryLine {
  id: number;
  text: string;
}

/**
 * A paced display queue for announcer lines, shared by the bracket and combat announcers.
 * Keeps only the newest `maxQueue` lines, so a fast run (Skip, or Instant combat) skips the
 * middle and stays current; each line holds for `displayMs` before the next advances.
 */
export const useCommentaryQueue = (displayMs: number, maxQueue: number) => {
  const [current, setCurrent] = useState<CommentaryLine | null>(null);
  const queueRef = useRef<CommentaryLine[]>([]);
  const idRef = useRef(0);
  const pumpingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showNext = useCallback(() => {
    const next = queueRef.current.shift();
    if (!next) {
      pumpingRef.current = false;
      return;
    }
    setCurrent(next);
    pumpingRef.current = true;
    timerRef.current = setTimeout(showNext, displayMs);
  }, [displayMs]);

  const enqueue = useCallback(
    (text: string) => {
      if (!text) return;
      queueRef.current.push({ id: ++idRef.current, text });
      if (queueRef.current.length > maxQueue) {
        queueRef.current.splice(0, queueRef.current.length - maxQueue);
      }
      if (!pumpingRef.current) showNext();
    },
    [showNext, maxQueue],
  );

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  return { current, enqueue };
};
