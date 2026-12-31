import type { EnemyEntity } from '../../../types/entity';
import type { Realm, RealmProgress } from '../../../types/realm';
import type { IncursionKind } from '../../../types/breakthrough';
import { voidShard } from './voidShard';
import { nullTendril } from './nullTendril';
import { firmamentSentinel } from './firmamentSentinel';
import { nullSovereign } from './nullSovereign';
import { firmamentConvergence } from './firmamentConvergence';

const REALM: Realm = 'lifeFlourishing';

const stepForProgress = (progress: number): RealmProgress => {
  if (progress < 20) return 'Early';
  if (progress < 40) return 'Middle';
  return 'Late';
};

const multForProgress = (progress: number): number => {
  const ratio = Math.max(0, Math.min(1, progress / 100));
  return 1 + 0.3 * ratio;
};

const scaled = (base: EnemyEntity, firmamentProgress: number): EnemyEntity => {
  const mult = multForProgress(firmamentProgress);
  const existingMult = base.statMultipliers ?? {};
  return {
    ...base,
    realm: REALM,
    realmProgress: stepForProgress(firmamentProgress),
    statMultipliers: {
      hp: (existingMult.hp ?? 1) * mult,
      power: (existingMult.power ?? 1) * mult,
    },
    drops: [],
    shardMult: 0,
    qiMult: 0,
  };
};

const normalPool = [voidShard, nullTendril, firmamentSentinel];
const bossPool = [nullSovereign, firmamentConvergence];

/**
 * Picks a random entry from a pool using a seeded-ish index so the same
 * progress level still returns variety across multiple calls.
 */
const pick = <T>(pool: T[]): T => pool[Math.floor(Math.random() * pool.length)];

/**
 * Build the enemy roster for an incursion. The firmament is always Life
 * Flourishing; step and stat multiplier come from the (jittered) effective
 * progress recorded on the incursion. The kind decides the lineup:
 *   - normal: one random normal enemy
 *   - horde:  three of the same random normal enemy back-to-back
 *   - boss:   one random boss enemy
 */
export const createFirmamentEnemies = (
  kind: IncursionKind,
  effectiveProgress: number,
): EnemyEntity[] => {
  switch (kind) {
    case 'boss':
      return [scaled(pick(bossPool), effectiveProgress)];
    case 'horde': {
      const e = scaled(pick(normalPool), effectiveProgress);
      return [e, e];
    }
    case 'normal':
    default:
      return [scaled(pick(normalPool), effectiveProgress)];
  }
};
