import { useMemo } from 'react';
import { PlayerEntity } from '../../types/entity';
import { ResolvedImagePack } from '../../types/entityImage';
import { getActivePlayerPosePack } from '../../util/getPlayerImages';
import { useGameFlags } from './useGameFlags';

/**
 * React hook that resolves the player's active pose pack (see
 * `getActivePlayerPosePack`) and re-evaluates it whenever the current game
 * flags or the supplied local variables change. Components consuming this
 * hook re-render automatically when a variant's `condition` becomes true or
 * stops being true.
 *
 * Pass `localVariables` to expose surface-specific state to the variant
 * condition (combat stats during combat, crafting stats during crafting,
 * auction funds, dual cultivation energy, etc.). Locals override flags on
 * collision so a flag named `hp` cannot mask a combat `hp` local.
 */
export const useActivePlayerPosePack = (
  player: PlayerEntity,
  localVariables?: Record<string, number>,
): ResolvedImagePack => {
  const { flags, flagsJSON } = useGameFlags();
  // Stable serialisation of locals so we don't re-evaluate the variant
  // expressions when the caller hands us a fresh-but-equal object on every
  // parent render (e.g. an inline `{ hp: playerState.stats.hp }`).
  const localsJSON = localVariables ? JSON.stringify(localVariables) : '';
  return useMemo(
    () =>
      getActivePlayerPosePack(
        player.sex,
        player.imageIndex,
        player.customImagePath,
        player.customImages,
        flags,
        localVariables,
        player.imageId,
      ),
    [
      player.sex,
      player.imageIndex,
      player.imageId,
      player.customImagePath,
      player.customImages,
      flagsJSON,
      flags,
      localsJSON,
      localVariables,
    ],
  );
};
