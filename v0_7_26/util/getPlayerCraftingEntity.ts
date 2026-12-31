import type { BreakthroughState } from '../types/breakthrough';
import type { CraftingEntity, PlayerEntity } from '../types/entity';
import { modHooksRegistry } from '../mod/modHooks';
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { getPlayerEntityCacheRevision } from './playerEntityCacheRevision';

export const createPlayerCraftingEntityGetters = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
) => {
  let revision = -1;
  let cached: CraftingEntity | undefined;
  return {
    getPlayerCraftingEntity: (): CraftingEntity => {
      const nextRevision = getPlayerEntityCacheRevision();
      if (modHooksRegistry.getHooks().onCreatePlayerCraftingEntity.length > 0) {
        return createPlayerCraftingEntity(player, breakthrough);
      }
      if (!cached || revision !== nextRevision) {
        cached = createPlayerCraftingEntity(player, breakthrough);
        revision = nextRevision;
      }
      return cached;
    },
  };
};

export type PlayerCraftingEntityGetters = ReturnType<typeof createPlayerCraftingEntityGetters>;
