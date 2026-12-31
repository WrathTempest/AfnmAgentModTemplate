import type { Buff, EnemyEntity } from '../../types';
import { unformedCore } from '../../data/monsters/coreFormation/unformedCore';
import { tr } from '../../util/translation';

export const createCompressionAltarEnemy = (
  altarBuff: Buff,
  numCompressions: number,
): EnemyEntity => {
  const enemy = { ...unformedCore };
  enemy.spawnCondition = {
    hpMult: 1,
    buffs: [{ ...altarBuff, stacks: numCompressions + 1 }],
  };
  enemy.imageScale = Math.max(0.8, 2 - numCompressions * 0.1);
  enemy.statMultipliers = {
    hp: Math.pow(1.12, numCompressions),
    power: Math.pow(1.12, numCompressions),
  };
  // Keep the complete name as one translation key instead of concatenating a
  // translated enemy name with a separately translated compression suffix.
  enemy.displayName = tr(
    'Unformed Core (Compression {num})',
    { num: numCompressions + 1 },
    'enemy',
  );
  return enemy;
};
