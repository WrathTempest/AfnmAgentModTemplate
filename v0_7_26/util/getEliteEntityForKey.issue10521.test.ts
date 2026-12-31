import { describe, it, expect } from 'vitest';
import { cloneDeep } from 'lodash';
import { linKeyIV } from '../data/mysticalRegion/keys/linKey';
import { regionMonsterMap } from '../data/mysticalRegion/monsters';
import { createEnemyCombatEntity } from './createEnemyCombatEntity';
import { CombatEntity, EnemyEntity } from '../types/entity';
import { getEncounterEntityForTooltip } from './getEliteEntityForKey';

const flags: Record<string, number> = {};

const buildCombatEnemyForStep = (
  pool: EnemyEntity[],
  keyDifficulty: 'Early' | 'Middle' | 'Late',
): CombatEntity => {
  const enemy = cloneDeep(pool[0]);
  enemy.realmProgress = keyDifficulty;
  return createEnemyCombatEntity(enemy, flags);
};

describe('getEncounterEntityForTooltip (issue #10521)', () => {
  it('matches the combat enemy on the boss step after the key difficulty override', () => {
    const key = linKeyIV;
    const bossPool = key.overrideEncounterPool?.boss ?? regionMonsterMap[key.realm].boss;

    const combatEntity = buildCombatEnemyForStep(bossPool, key.difficulty);
    const genericElite = createEnemyCombatEntity(
      regionMonsterMap[key.realm].elite[0],
      flags,
    );
    expect(combatEntity.stats.power).toBeGreaterThan(genericElite.stats.power);

    const tooltipEntity = getEncounterEntityForTooltip(key, bossPool, flags);

    expect(tooltipEntity).toBeDefined();
    expect(tooltipEntity!.stats.power).toBeCloseTo(combatEntity.stats.power, -1);
    expect(tooltipEntity!.realmProgress).toBe(key.difficulty);
    expect(tooltipEntity!.stats.power).toBeGreaterThan(genericElite.stats.power);
  });
});
