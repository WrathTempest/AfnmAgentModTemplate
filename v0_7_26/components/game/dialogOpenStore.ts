import { useSyncExternalStore } from 'react';

// Tracks how many GameDialogs are currently mounted, so background screens
// (e.g. the pillar grid) can disable their own pan/zoom interactions while a
// dialog is open.
let openCount = 0;
const listeners = new Set<() => void>();

const emit = (): void => {
  listeners.forEach((listener) => listener());
};

export const incrementOpenDialogs = (): void => {
  openCount++;
  emit();
};

export const decrementOpenDialogs = (): void => {
  openCount = Math.max(0, openCount - 1);
  emit();
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = (): boolean => openCount > 0;

/** Reactive hook: true while any GameDialog is open. */
export const useAnyDialogOpen = (): boolean => useSyncExternalStore(subscribe, getSnapshot);
