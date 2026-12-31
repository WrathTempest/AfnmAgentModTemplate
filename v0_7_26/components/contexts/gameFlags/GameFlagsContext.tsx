import React, { useContext, useMemo, useState, useEffect, useRef } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { getFlags, selectGameFlagsInput } from '../../../util/getFlags';
import { getGlobalModFlags, subscribeToGlobalModFlags } from '../../../util/globalModFlags';
import { getPlayerEntityCacheRevision } from '../../../util/playerEntityCacheRevision';
import { GameFlags, GameFlagsContext } from './createGameFlagsContext';
import { PlayerEntitiesContext } from '../playerEntities/createPlayerEntitiesContext';

export const GameFlagsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Subscribe only to the slices getFlags actually reads. shallowEqual keeps the
  // selected object reference stable until one of those slices changes, so this
  // component re-renders solely when the flag inputs change, not on every dispatch.
  const input = useSelector(selectGameFlagsInput, shallowEqual);
  const entities = useContext(PlayerEntitiesContext);

  const [globalModFlags, setGlobalModFlags] = useState(() => getGlobalModFlags());

  useEffect(() => {
    return subscribeToGlobalModFlags(() => {
      setGlobalModFlags(getGlobalModFlags());
    });
  }, []);

  // Cache lives across renders; it is invalidated whenever the inputs change.
  const cacheRef = useRef<GameFlags | null>(null);
  const cacheRevision = useRef(-1);

  const value = useMemo(() => {
    // Inputs changed (new memo) -> drop the stale cache so the next reader recomputes.
    cacheRef.current = null;

    return {
      get: (): GameFlags => {
        const revision = getPlayerEntityCacheRevision();
        if (!cacheRef.current || cacheRevision.current !== revision) {
          const computed = entities ? getFlags(input, {}, entities) : getFlags(input, {});
          const flags = Object.keys(globalModFlags).length
            ? { ...globalModFlags, ...computed }
            : computed;
          cacheRef.current = { flags, flagsJSON: JSON.stringify(flags) };
          cacheRevision.current = revision;
        }
        return cacheRef.current;
      },
    };
  }, [input, globalModFlags, entities]);

  return <GameFlagsContext.Provider value={value}>{children}</GameFlagsContext.Provider>;
};
