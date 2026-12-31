import { describe, expect, it } from 'vitest';
import type { CraftingBuff } from '../types/craftingBuff';
import { migrateNineFatesFlameBuff } from './versionMigrator';

const makeFlameBuff = (eqn: string): CraftingBuff => ({
  name: 'Nine Fates Flame (IV)',
  icon: '',
  canStack: false,
  stats: { critchance: { value: 1, stat: undefined, eqn } },
  effects: [],
  stacks: 1,
  displayLocation: 'none',
});

describe('migrateNineFatesFlameBuff (#11941)', () => {
  it('updates stored Flame IV equations in saves with an active craft', () => {
    const buff = makeFlameBuff('max(0, successChanceBonus - 100)');

    expect(migrateNineFatesFlameBuff(buff)).toBe(true);
    expect(buff.stats?.critchance?.eqn).toBe('max(0, successChanceBonus * 100 - 100)');
  });

  it('leaves current flame equations and unrelated buffs unchanged', () => {
    const current = makeFlameBuff('max(0, successChanceBonus * 100 - 100)');
    const unrelated = { ...makeFlameBuff('max(0, successChanceBonus - 100)'), name: 'Other Flame' };

    expect(migrateNineFatesFlameBuff(current)).toBe(false);
    expect(migrateNineFatesFlameBuff(unrelated)).toBe(false);
  });
});
