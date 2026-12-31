import type { BreakthroughState } from '../types/breakthrough';
import type { CombatEntity, PlayerEntity } from '../types/entity';
import { modHooksRegistry } from '../mod/modHooks';
import { createPlayerCombatTooltipEntity } from './createPlayerCombatEntity';
import { getPlayerEntityCacheRevision } from './playerEntityCacheRevision';

/** The provider supplies the inputs once. Readers only request the current preview. */
export const createPlayerCombatEntityGetters = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
) => {
  let revision = -1;
  let cached: CombatEntity | undefined;
  return {
    getPlayerCombatEntity: (): CombatEntity => {
      const nextRevision = getPlayerEntityCacheRevision();
      if (modHooksRegistry.getHooks().onCreatePlayerCombatEntity.length > 0) {
        return createPlayerCombatTooltipEntity(player, breakthrough);
      }
      if (!cached || revision !== nextRevision) {
        cached = createPlayerCombatTooltipEntity(player, breakthrough);
        revision = nextRevision;
      }
      return cached;
    },
  };
};

export type PlayerCombatEntityGetters = ReturnType<typeof createPlayerCombatEntityGetters>;
