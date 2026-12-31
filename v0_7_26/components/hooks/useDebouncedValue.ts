import { useEffect, useState } from 'react';

/**
 * Returns a value that lags `value` by `delayMs` of inactivity.
 *
 * Each time `value` changes, a timer is started; if `value` changes again
 * before the timer fires, the timer is reset. The returned value only
 * updates after the input has been stable for `delayMs`. This is the
 * "trailing-edge debounce" pattern, which is what search-as-you-type
 * inputs want: heavy filter work runs once per pause in typing instead
 * of once per keystroke.
 *
 * The initial render returns `value` directly, so the first paint is not
 * delayed; only subsequent changes are debounced.
 */
export const useDebouncedValue = <T>(value: T, delayMs: number): T => {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
};
