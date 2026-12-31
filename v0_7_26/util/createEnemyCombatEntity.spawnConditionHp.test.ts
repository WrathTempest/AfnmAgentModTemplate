import { describe, expect, it } from 'vitest';
import type { Buff } from '../types/buff';
import { unformedCore } from '../data/monsters/coreFormation/unformedCore';
import { createEnemyCombatEntity } from './createEnemyCombatEntity';
import { getVariablesFromEntity } from './getVariablesFromEntity';

const meditativeImmortality: Buff = {
  name: 'Meditative Immortality',
  icon: 'MeditativeImmortality.webp',
  canStack: true,
  stats: {
    maxhp: { value: 0.1, stat: 'maxhp', scaling: 'stacks' },
  },
  stacks: 21,
};

describe('enemy spawn-condition health', () => {
  it('starts at the buffed max health while preserving the spawn health fraction', () => {
    const enemy = createEnemyCombatEntity(
      {
        ...unformedCore,
        spawnCondition: { hpMult: 1, buffs: [meditativeImmortality] },
      },
      {},
    );

    const maxHp = getVariablesFromEntity(enemy).get('maxhp') ?? enemy.stats.maxhp;

    expect(enemy.stats.hp).toBe(maxHp);
  });

  it('keeps intentional spawn health reductions when a buff raises max health', () => {
    const enemy = createEnemyCombatEntity(
      {
        ...unformedCore,
        spawnCondition: { hpMult: 0.5, buffs: [meditativeImmortality] },
      },
      {},
    );

    const maxHp = getVariablesFromEntity(enemy).get('maxhp') ?? enemy.stats.maxhp;

    expect(enemy.stats.hp / maxHp).toBeCloseTo(0.5);
  });
});
