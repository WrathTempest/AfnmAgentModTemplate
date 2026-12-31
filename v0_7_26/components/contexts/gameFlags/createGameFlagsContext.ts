import { createContext } from 'react';

export interface GameFlags {
  flags: Record<string, number>;
  flagsJSON: string;
}

export interface GameFlagsContextValue {
  /**
   * Lazily computes the flags on first call after the relevant store slices
   * change, then caches and returns the same result for every subsequent caller
   * until the next change.
   */
  get: () => GameFlags;
}

export const GameFlagsContext = createContext<GameFlagsContextValue | undefined>(undefined);
