import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { getStickyValue, setStickyValue } from '../../util/stickyState';

export function useStickyState<T>(defaultValue: T, key: string): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => getStickyValue<T>(key, defaultValue));

  useEffect(() => {
    setStickyValue(key, value);
  }, [key, value]);

  return [value, setValue];
}
