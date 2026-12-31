import { useCallback, useRef } from 'react';

// Returns a referentially-stable function whose identity never changes across
// renders, while always invoking the latest version of `fn`. Use this to pass
// event handlers into React.memo children without defeating memoization: the
// handler body can freely close over changing state, yet the child sees a
// constant prop and skips re-rendering when nothing else changed.
export function useStableCallback<A extends unknown[], R>(
  fn: (...args: A) => R,
): (...args: A) => R {
  const ref = useRef(fn);
  ref.current = fn;
  return useCallback((...args: A) => ref.current(...args), []);
}
