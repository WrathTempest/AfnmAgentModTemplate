/**
 * Regression test for issue #9123: Karmic Reprise has inconsistent and
 * anomalous stack gain behaviour, with the enemy gaining 5 stacks per action.
 *
 * Karmic Reprise's tooltip reads: "Each time a damaging technique is used,
 * gain a stack." The current trigger is `use.damage`, which fires once per
 * damage event rather than once per damaging technique. During a single
 * technique use the source's equipment / artefacts can fire additional
 * `use.damage` triggers (e.g. Cinder Crane's Stoked Flame procs on the first
 * hit and its own `kind: 'damage'` effect fires `use.damage` again from
 * executeBuff). Each of those fires feeds the buff, so a single technique
 * use stacks Karmic Reprise several times.
 *
 * The fix listens on `technique.use.damage` (fired once per technique in
 * executeTechnique.ts) so the trigger only counts damage that came from a
 * real technique, not from a buff that deals damage inside the cascade.
 */

import { beforeAll, describe, expect, test } from 'vitest';
import { executeTechnique } from '../executeTechnique';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';
// Import the production technique so this test fails when the trigger is
// wrong and passes only after the fix.
import { karmicReprise } from '../../data/techniques/none/starObservers/rank3/karmicReprise';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Player',
    icon: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 100, ...overrideStats },
    stance: { name: 'test', techniques: [] },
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
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

// Mirrors how createBuff wires a technique's buff onto the source so the
// resulting entity has the real Karmic Reprise buff with its triggered
// effect attached.
const getKarmicRepriseBuff = (): Buff => {
  const effect = karmicReprise.effects[0];
  if (effect.kind !== 'buffTarget') throw new Error('expected buffTarget');
  return effect.buff as unknown as Buff;
};

// A buff that listens to `use.damage` and deals damage on the next trigger.
// This models an equipment / artefact proc (e.g. Cinder Crane's Stoked Flame)
// that fires inside a technique's damage cascade. The proc itself calls
// `dealDamage`, which causes executeBuff to fire `use.damage` once more.
const nextHitProc: Buff = {
  name: 'Next Hit Proc',
  icon: '',
  canStack: true,
  stats: undefined,
  stacks: 1,
  triggeredBuffEffects: [
    {
      trigger: 'use.damage',
      effects: [
        {
          kind: 'damage',
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

// A trivial single-damage technique. Its only role is to fire `use.damage`
// once, which the proc then chains off.
const dummyHit: Technique = {
  name: 'Dummy Hit',
  icon: '',
  type: 'weapon',
  realm: 'coreFormation',
  effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
};

const karmicStacks = (entity: CombatEntity): number =>
  entity.buffs.find((b) => b.name === 'Karmic Reprise')?.stacks ?? 0;

describe('Karmic Reprise stacks once per damaging technique, not per damage event (issue #9123)', () => {
  test('a single technique use with one damage-proc adds 1 stack, not 2', () => {
    // Player has Karmic Reprise (starts at 1 stack) and a damage proc. The
    // technique fires `use.damage` once for its own hit, then the proc's own
    // damage effect fires `use.damage` a second time. With the buggy
    // `use.damage` trigger, both fires add a stack (final = 3). With the
    // fix the proc's fire is ignored and only the technique's hit counts
    // (final = 2).
    const player = makeEntity([getKarmicRepriseBuff(), { ...nextHitProc }]);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(dummyHit, player, enemy, makeRoundState(), combatState, 'combat.test');

    expect(karmicStacks(player)).toBe(2);
  });

  test('a single technique use without any proc still adds 1 stack', () => {
    // Baseline check: a plain technique should still advance Karmic Reprise
    // by exactly one stack. This guards against a fix that accidentally
    // silences the buff entirely.
    const player = makeEntity([getKarmicRepriseBuff()]);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(dummyHit, player, enemy, makeRoundState(), combatState, 'combat.test');

    expect(karmicStacks(player)).toBe(2);
  });
});
