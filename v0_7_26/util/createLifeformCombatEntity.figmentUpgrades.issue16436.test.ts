import { describe, expect, it } from 'vitest';
import type { FigmentUpgrades } from '../types/breakthrough';
import { fatewoven } from '../data/life/forms/tier1/fatewoven';
import { createLifeformCombatEntity } from './createLifeformCombatEntity';

describe('lifeform figment upgrades (issue #16436)', () => {
  it('adds each crit multiplier upgrade as one percentage point', () => {
    const baseStats = {
      eyes: 100,
      meridians: 100,
      dantian: 100,
      muscles: 100,
      digestion: 100,
      flesh: 100,
    };
    const upgrades: FigmentUpgrades = {
      hp: 0,
      power: 0,
      protection: 0,
      barrierMit: 0,
      critMult: 27,
      enhancement: 0,
    };
    const baseline = createLifeformCombatEntity(
      fatewoven,
      baseStats,
      'lifeFlourishing',
      'Early',
    );
    const upgraded = createLifeformCombatEntity(
      fatewoven,
      baseStats,
      'lifeFlourishing',
      'Early',
      undefined,
      undefined,
      upgrades,
    );

    expect(upgraded.stats.critmultiplier - baseline.stats.critmultiplier).toBe(27);
  });
});
