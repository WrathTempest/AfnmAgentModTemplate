/**
 * Regression test for issue #8590: the per-stack multiplier of a `customScaling`
 * is printed in the combat log as "x custom (final#)", which leaks the
 * implementation label and never tells the player what the multiplier IS.
 *
 * The player reports the Sunlight to Moonlight conversion heal landing as
 *   `0.2 x power (13,802) = 2760 x custom (4692)`
 * when it should disclose the per-stack +5% bonus somewhere, matching what the
 * tooltip itself states ("+5% per stack converted").
 *
 * The mirror of this lives in executeTechniqueEffect (issue #8396 covered the
 * Sunlight trigger path there), but the log call is duplicated in BOTH
 * executeBuff.ts and executeTechniqueEffect.ts so we pin the message in both
 * spots here.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from './executeBuff';
import { executeTechniqueEffect } from './executeTechniqueEffect';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff, BuffEffect } from '../../types/buff';
import type { TechniqueEffect } from '../../types/technique';
import type { CurrentCombatState } from '../../types/combat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], overrides: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100, ...overrides },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  } as unknown as CombatEntity);

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    gameFlags: {},
  } as unknown as CurrentCombatState);

/**
 * A buff that mirrors Sunlight's conversion heal shape:
 *   value 0.2 of power, plus +5% per stack.
 * Power is set to 100, so base = 100 * 0.2 = 20, and with stacks = 14 the
 * final = 20 * (1 + 0.05 * 14) = 34.
 */
const makeConvertHealBuff = (stacks: number): Buff =>
  ({
    name: 'Sunlight',
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
  } as unknown as Buff);

const healWithCustomScaling: BuffEffect = {
  kind: 'heal',
  amount: {
    value: 0.2,
    stat: 'power',
    customScaling: { multiplier: 0.05, scaling: 'stacks' },
  },
} as unknown as BuffEffect;

describe('customScaling log breakdown: the multiplier value is disclosed (issue #8590)', () => {
  it('executeBuff: the per-stack multiplier is named, not just "custom"', () => {
    const buff = makeConvertHealBuff(14);
    const source = makeEntity([buff], { power: 100 });
    const target = makeEntity();
    const combatState = makeState(source, target);

    executeBuff([healWithCustomScaling], buff, source, target, combatState, [], undefined, 'p');

    // The current bug: the breakdown ends with `x custom (<num>34</num>)`,
    // which leaks the internal label and never says the +5% per stack.
    const logged = JSON.stringify(combatState.combatLog);
    expect(logged).not.toMatch(/x custom/);
    // The fix should expose the +5% per-stack multiplier in the message so the
    // player can see why the final number (34) is larger than the base (20).
    expect(logged).toMatch(/"pct":"5"/);
  });

  it('executeTechniqueEffect: the per-stack multiplier is named, not just "custom"', () => {
    const buff = makeConvertHealBuff(14);
    const source = makeEntity([buff], { power: 100 });
    const target = makeEntity();
    const combatState = makeState(source, target);

    executeTechniqueEffect(
      healWithCustomScaling as unknown as TechniqueEffect,
      0,
      getVariablesFromEntity(source, target),
      source,
      target,
      source.animations,
      combatState,
      [],
      undefined,
      [],
      'Technique',
      undefined,
      undefined,
      'p',
    );

    const logged = JSON.stringify(combatState.combatLog);
    expect(logged).not.toMatch(/x custom/);
    expect(logged).toMatch(/"pct":"5"/);
  });
});
