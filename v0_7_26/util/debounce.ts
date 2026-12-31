/**
 * Trailing-edge debounce.
 *
 * Returns a function that defers calling `fn` until `delayMs` have passed
 * since the last invocation. Each call resets the timer, so a burst of N
 * calls in rapid succession produces exactly one trailing `fn` invocation
 * `delayMs` after the final call.
 *
 * The returned object exposes a `cancel` method that drops any pending
 * invocation. Useful in tests and in cleanup paths where a pending call
 * would observe stale state.
 */
export interface DebouncedFn<TArgs extends readonly unknown[]> {
  (...args: TArgs): void;
  cancel: () => void;
}

export const debounce = <TArgs extends readonly unknown[]>(
  fn: (...args: TArgs) => void,
  delayMs: number,
): DebouncedFn<TArgs> => {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const wrapped = ((...args: TArgs) => {
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, delayMs);
  }) as DebouncedFn<TArgs>;

  wrapped.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return wrapped;
};
