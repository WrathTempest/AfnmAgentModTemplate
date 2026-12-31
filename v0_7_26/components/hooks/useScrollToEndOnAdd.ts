import { useCallback, useLayoutEffect, useRef } from 'react';

export interface ScrollToEndOnAdd {
  /** Attach to the scrolling container holding the list. */
  ref: React.RefObject<HTMLDivElement | null>;
  /** Call when adding an entry; the container scrolls once the new row renders. */
  requestScrollToEnd: () => void;
}

/**
 * Keeps a newly added list row in view. The scroll is deferred until the row
 * count changes so it runs after the new row is laid out, which matters when
 * the list is driven by a store update rather than local state.
 */
export const useScrollToEndOnAdd = (itemCount: number): ScrollToEndOnAdd => {
  const ref = useRef<HTMLDivElement | null>(null);
  const pending = useRef(false);

  const requestScrollToEnd = useCallback(() => {
    pending.current = true;
  }, []);

  useLayoutEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const container = ref.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [itemCount]);

  return { ref, requestScrollToEnd };
};
