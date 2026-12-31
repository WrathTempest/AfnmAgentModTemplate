import { useContext } from 'react';
import {
  UnlockedLocationsContext,
  UnlockedLocationsContextValue,
} from '../contexts/unlockedLocations/createUnlockedLocationsContext';

export const useUnlockedLocations = (): UnlockedLocationsContextValue => {
  const context = useContext(UnlockedLocationsContext);
  if (!context) {
    return { get: () => ({ locations: [], names: new Set<string>() }) };
  }
  return context;
};
