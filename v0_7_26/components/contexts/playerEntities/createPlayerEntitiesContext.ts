import { createContext } from 'react';
import type { PlayerCombatEntityGetters } from '../../../util/getPlayerCombatEntity';
import type { PlayerCraftingEntityGetters } from '../../../util/getPlayerCraftingEntity';

export interface PlayerEntitiesContextValue
  extends PlayerCombatEntityGetters, PlayerCraftingEntityGetters {}

/** The active game's lazy, shared entity previews. Mutable runs use fresh builders. */
export const PlayerEntitiesContext = createContext<PlayerEntitiesContextValue | undefined>(
  undefined,
);
