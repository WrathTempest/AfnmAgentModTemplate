import { useMemo } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { createPlayerCombatEntityGetters } from '../../../util/getPlayerCombatEntity';
import { createPlayerCraftingEntityGetters } from '../../../util/getPlayerCraftingEntity';
import { PlayerEntitiesContext } from './createPlayerEntitiesContext';

export const PlayerEntitiesProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { player, breakthrough } = useSelector(
    (state: RootState) => ({ player: state.player.player, breakthrough: state.breakthrough }),
    shallowEqual,
  );
  // The getters capture one Redux snapshot and build nothing until called.
  // Unrelated updates keep both the context value and its cached previews intact.
  const value = useMemo(
    () => ({
      ...createPlayerCombatEntityGetters(player, breakthrough),
      ...createPlayerCraftingEntityGetters(player, breakthrough),
    }),
    [player, breakthrough],
  );
  return <PlayerEntitiesContext.Provider value={value}>{children}</PlayerEntitiesContext.Provider>;
};
