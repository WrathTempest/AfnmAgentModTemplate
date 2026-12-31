import type { ArenaActor } from './scene';
import type { CombatVfxCue } from '../../../types/combatVfx';
import { vfxHash } from '../vfx/techniqueVfx';

export interface FighterProfile {
  attackSpeed: number;
  releaseOffset: number;
  releaseGap: number;
  movementSpeed: number;
  movementDuration: number;
  stride: number;
  lift: number;
  flank: number;
  dodgeSide: number;
  breathRate: number;
  phase: number;
}
const profiles = new Map<string, FighterProfile>();

/** One presentation vocabulary for both teams, independent of simulation roles. */
export function isArenaFighter(actor: Pick<ArenaActor, 'kind' | 'waiting'>): boolean {
  return actor.kind !== 'artefact' && !actor.waiting;
}

export function isFighterRelease(
  actor: Pick<ArenaActor, 'kind' | 'waiting'>,
  emitter: CombatVfxCue['emitter'],
): boolean {
  return isArenaFighter(actor) && (!emitter || Boolean(emitter.avatar));
}

/** Name sets the base tempo. A stable instance separates identical creatures,
 * without using simulation randomness, transient party UUIDs or a frame clock.
 */
export function fighterProfile(
  actor: Pick<ArenaActor, 'name' | 'instance' | 'side'>,
): FighterProfile {
  const key = `${actor.side}:${actor.name}:${actor.instance}`;
  const cached = profiles.get(key);
  if (cached) return cached;
  const speed = vfxHash(actor.name + ':attack-speed') / 4294967296;
  const variation = (property: string) => vfxHash(`${key}:${property}`) / 4294967296;
  const attackSpeed = 0.85 + speed * 0.3;
  const profile = {
    attackSpeed,
    releaseOffset: variation('offset') * 0.2,
    releaseGap: (0.28 + variation('gap') * 0.16) / attackSpeed,
    movementSpeed: 0.85 + variation('movement-speed') * 0.3,
    movementDuration: 0.9 + variation('movement-duration') * 0.25,
    stride: 0.8 + variation('stride') * 0.4,
    lift: 0.8 + variation('lift') * 0.35,
    flank: (variation('flank') - 0.5) * 0.36,
    dodgeSide: variation('dodge') < 0.5 ? -1 : 1,
    breathRate: 1.3 + variation('breath') * 0.6,
    phase: variation('phase') * Math.PI * 2,
  };
  if (profiles.size >= 512) {
    const oldest = profiles.keys().next();
    if (!oldest.done) profiles.delete(oldest.value);
  }
  profiles.set(key, profile);
  return profile;
}
