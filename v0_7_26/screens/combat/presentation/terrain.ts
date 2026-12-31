import { battleArenas, isBattleArenaTerrain, locationBattleArena } from '../../../battle/arenas';
import type { BattleArenaTerrain } from '../../../types/battle';
import type { GameLocation } from '../../../types/location';

export function combatArenaTerrain(
  background: string,
  location: Pick<GameLocation, 'music' | 'ambience' | 'battleArena'>,
): BattleArenaTerrain {
  for (const [terrain, arena] of Object.entries(battleArenas))
    if (arena.image === background && isBattleArenaTerrain(terrain)) return terrain;
  return locationBattleArena(location);
}
