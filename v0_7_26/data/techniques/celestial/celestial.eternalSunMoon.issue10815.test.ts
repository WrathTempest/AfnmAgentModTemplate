// Regression tests for issue #10815. Drives a real `convertSelf`
// technique effect; the regular and Eternal Sunlight/Moonlight stack
// counts differ per scenario so the bug shows as missing or wrong damage.

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechniqueEffect } from '../../../combat/effects/executeTechniqueEffect';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { combatStatistics } from '../../../types/stat';
import type { CombatStatsMap } from '../../../types/stat';
import type { CombatEntity } from '../../../types/entity';
import type { Buff } from '../../../types/buff';
import type { TechniqueEffect, Technique } from '../../../types/technique';
import type { CurrentCombatState } from '../../../types/combat';
import {
  eternalSunlight,
  eternalMoonlight,
  sunlight,
  moonlight,
  celestialRotation,
} from './celestial';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const POWER = 100;
const TARGET_HP = 100000;

const makeEntity = (
  buffs: Buff[],
  overrides: Partial<{ hp: number; power: number; maxhp: number }> = {},
): CombatEntity => {
  const stamped = buffs.map((b) => ({
    ...b,
    uniqueId: b.name + '_' + (b.stacks ?? 0),
  }));
  return {
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: {
      ...zeroStats(),
      hp: overrides.hp ?? TARGET_HP,
      maxhp: overrides.maxhp ?? TARGET_HP,
      power: overrides.power ?? POWER,
    },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: stamped,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  } as unknown as CombatEntity;
};

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    gameFlags: {},
  }) as unknown as CurrentCombatState;

// convertSelf with triggerKey=celestialRotation fires both triggers.
const runConvertDamage = (
  sourceBuffs: Buff[],
  sourceName: 'Sunlight' | 'Moonlight',
  targetName: 'Moonlight' | 'Sunlight',
): number => {
  const source = makeEntity(sourceBuffs);
  const target = makeEntity([], { hp: TARGET_HP, maxhp: TARGET_HP });
  const combatState = makeState(source, target);

  const sourceBuff = sourceName === 'Sunlight' ? sunlight : moonlight;
  const targetBuff = targetName === 'Moonlight' ? moonlight : sunlight;

  const effect: TechniqueEffect = {
    kind: 'convertSelf',
    source: sourceBuff,
    target: targetBuff,
    amount: { value: 1, stat: undefined },
    triggerKey: celestialRotation,
  } as unknown as TechniqueEffect;

  executeTechniqueEffect(
    effect,
    0,
    getVariablesFromEntity(source, target),
    source,
    target,
    source.animations,
    combatState,
    [],
    undefined as unknown as Technique,
    [],
    'Technique',
    undefined,
    undefined,
    'p',
  );
  return TARGET_HP - target.stats.hp;
};

describe('Eternal Sunlight / Eternal Moonlight conversion effects (issue #10815)', () => {
  // If scaling wrongly read the regular buff, lowDamage would equal highDamage.
  it('Eternal Sunlight deals damage on sun->moon scaled by its OWN stacks', () => {
    const lowDamage = runConvertDamage(
      [
        { ...sunlight, stacks: 17 } as Buff,
        { ...eternalSunlight, stacks: 2 } as Buff,
      ],
      'Sunlight',
      'Moonlight',
    );
    const highDamage = runConvertDamage(
      [
        { ...sunlight, stacks: 17 } as Buff,
        { ...eternalSunlight, stacks: 10 } as Buff,
      ],
      'Sunlight',
      'Moonlight',
    );

    expect(lowDamage).toBeGreaterThan(0);
    expect(highDamage).toBeGreaterThan(lowDamage);
  });

  // Eternal Sunlight must only listen on the sun->moon key.
  it('Eternal Sunlight does NOT fire on moon->sun', () => {
    const dmg = runConvertDamage(
      [
        { ...moonlight, stacks: 1 } as Buff,
        { ...eternalSunlight, stacks: 10 } as Buff,
      ],
      'Moonlight',
      'Sunlight',
    );
    expect(dmg).toBe(0);
  });

  it('Eternal Moonlight deals damage on moon->sun scaled by its OWN stacks', () => {
    const lowDamage = runConvertDamage(
      [
        { ...moonlight, stacks: 19 } as Buff,
        { ...eternalMoonlight, stacks: 3 } as Buff,
      ],
      'Moonlight',
      'Sunlight',
    );
    const highDamage = runConvertDamage(
      [
        { ...moonlight, stacks: 19 } as Buff,
        { ...eternalMoonlight, stacks: 12 } as Buff,
      ],
      'Moonlight',
      'Sunlight',
    );

    expect(lowDamage).toBeGreaterThan(0);
    expect(highDamage).toBeGreaterThan(lowDamage);
  });

  it('Eternal Moonlight does NOT fire on sun->moon', () => {
    const dmg = runConvertDamage(
      [
        { ...sunlight, stacks: 1 } as Buff,
        { ...eternalMoonlight, stacks: 10 } as Buff,
      ],
      'Sunlight',
      'Moonlight',
    );
    expect(dmg).toBe(0);
  });
});
