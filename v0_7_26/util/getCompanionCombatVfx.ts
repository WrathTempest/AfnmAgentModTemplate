import type { Buff } from '../types/buff';
import type { Character } from '../types/character';

/** Reuse the companion's authored fighting style without changing their aid effects or school mechanics. */
export function getCompanionCombatVfx(
  character: Pick<Character, 'battleLoadout'>,
  buff?: Pick<Buff, 'vfx'>,
): Buff['vfx'] {
  return buff?.vfx ?? character.battleLoadout?.martial.vfx;
}
