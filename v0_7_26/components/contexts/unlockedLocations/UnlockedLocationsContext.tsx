import React, { useMemo } from 'react';
import { getCachedUnlockedLocations, UnlockedLocations } from '../../../util/unlockedLocations';
import { useGameFlagsGetter } from '../../hooks/useGameFlags';
import {
  UnlockedLocationsContext,
  UnlockedLocationsContextValue,
} from './createUnlockedLocationsContext';

export const UnlockedLocationsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Grab the lazy flags getter, not the flags themselves. The flags are read
  // (and computed) only when get() is actually called, so renders that never
  // ask for unlocked locations do not trigger that work.
  const getGameFlags = useGameFlagsGetter();

  const value = useMemo<UnlockedLocationsContextValue>(
    () => ({
      get: (): UnlockedLocations => getCachedUnlockedLocations(getGameFlags().flags),
    }),
    [getGameFlags],
  );

  return (
    <UnlockedLocationsContext.Provider value={value}>{children}</UnlockedLocationsContext.Provider>
  );
};
