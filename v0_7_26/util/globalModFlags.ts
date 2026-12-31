type Listener = () => void;

let globalModFlags: Record<string, number> = {};
const listeners: Set<Listener> = new Set();

export const getGlobalModFlags = (): Record<string, number> => globalModFlags;

export const setGlobalModFlag = (flag: string, value: number): void => {
  globalModFlags = { ...globalModFlags, [flag]: value };
  listeners.forEach((l) => l());
};

/**
 * Replace all global mod flags with the provided map.
 * Used internally to load the persisted flags file on startup.
 * This replaces the entire flags object, so any flags not present in the
 * provided map will be removed from memory.
 */
export const setAllGlobalModFlags = (flags: Record<string, number>): void => {
  globalModFlags = { ...flags };
  listeners.forEach((l) => l());
};

export const subscribeToGlobalModFlags = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
