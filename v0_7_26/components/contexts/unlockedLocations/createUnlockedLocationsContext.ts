import { createContext } from 'react';
import { UnlockedLocations } from '../../../util/unlockedLocations';

export interface UnlockedLocationsContextValue {
  /**
   * Returns the set of unlocked locations for the current flags. The location
   * graph walk is cached and only re-run when a flag the graph reads actually
   * changes, so repeated calls are effectively free and return a stable
   * reference.
   */
  get: () => UnlockedLocations;
}

export const UnlockedLocationsContext = createContext<UnlockedLocationsContextValue | undefined>(
  undefined,
);
