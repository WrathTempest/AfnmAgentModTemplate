import { describe, expect, test, beforeAll } from 'vitest';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { executeTechnique } from '../executeTechnique';
import { propheticDrain, lifeSiphon } from '../../data/life/forms/tier3/fateConduit/propheticLeech';
import { markOfFleeting } from '../../data/life/forms/tier2/fatewoven/fateConduit';
import { markOfRuin, markOfUnraveling, doomedFate } from '../../data/life/forms/tier1/fatewoven';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { Technique } from '../../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = [], overrideStats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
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

const applyMark = (buff: Buff, count: number, player: CombatEntity, enemy: CombatEntity, state: CurrentCombatState) => {
  const tech: Technique = {
    name: 'apply ' + buff.name,
    icon: '',
    type: 'none',
    realm: 'qiCondensation',
    effects: Array.from({ length: count }, () => ({
      kind: 'buffTarget' as const,
      buff,
      amount: { value: buff.stacks, stat: undefined },
    })),
  };
  executeTechnique(tech, player, enemy, makeRoundState(), state, 'combat.round.1');
};

const bigHit = (player: CombatEntity, enemy: CombatEntity, state: CurrentCombatState) => {
  const tech: Technique = {
    name: 'Big Hit',
    icon: '',
    type: 'none',
    realm: 'qiCondensation',
    effects: [{ kind: 'damage', amount: { value: 1000, stat: 'power' } }],
  };
  executeTechnique(tech, player, enemy, makeRoundState(), state, 'combat.round.1');
};

const siphonStacks = (player: CombatEntity) =>
  player.buffs.find((b) => b.name === lifeSiphon.name)?.stacks ?? 0;

describe('Prophetic Drain - one Life Siphon per prophecy fulfilled', () => {
  test('3 Mark of Fleeting -> 3 Life Siphon', () => {
    const player = makeEntity([{ ...propheticDrain }], { power: 100 });
    const enemy = makeEntity([], { power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);
    applyMark(markOfFleeting, 3, player, enemy, state);
    bigHit(player, enemy, state);
    expect(siphonStacks(player)).toBe(3);
  });

  test('3 Mark of Ruin -> 3 Life Siphon', () => {
    const player = makeEntity([{ ...propheticDrain }], { power: 100 });
    const enemy = makeEntity([], { power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);
    applyMark(markOfRuin, 3, player, enemy, state);
    // Mark of Ruin needs 9 hits each.
    for (let i = 0; i < 12; i++) bigHit(player, enemy, state);
    expect(siphonStacks(player)).toBe(3);
  });

  test('2 Mark of Fleeting + 3 Mark of Unraveling -> 5 Life Siphon', () => {
    const player = makeEntity([{ ...propheticDrain }], { power: 100 });
    const enemy = makeEntity([], { power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);
    applyMark(markOfFleeting, 2, player, enemy, state);
    applyMark(markOfUnraveling, 3, player, enemy, state);
    bigHit(player, enemy, state);
    expect(siphonStacks(player)).toBe(5);
  });

  test('CASCADE: 3 Fleeting + 3 Ruin, single hit (Ruin fulfils via self-damage hits)', () => {
    const player = makeEntity([{ ...propheticDrain }], { power: 100 });
    const enemy = makeEntity([], { power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);
    applyMark(markOfFleeting, 3, player, enemy, state);
    applyMark(markOfRuin, 3, player, enemy, state);
    bigHit(player, enemy, state);
    // 3 Fleeting + (however many Ruin reach 9 hits via cascade self-damage)
    expect(siphonStacks(player)).toBeGreaterThanOrEqual(3);
  });

  test('REGRESSION: prophecy fulfilled DURING drain heal subtree still grants a siphon', () => {
    // A buff that, when the holder heals, deals damage to the enemy. This mimics
    // Sanguine Wrath (damage on overheal). The damage fulfils a SECOND prophecy
    // while we are still inside Prophetic Drain's triggered-effect subtree.
    const healWrath: Buff = {
      name: 'Test Heal Wrath',
      icon: '',
      canStack: false,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'healthHealed',
          effects: [{ kind: 'damage', amount: { value: 100, stat: 'power' } }],
        },
      ],
    } as unknown as Buff;

    // Player below max HP so the drain heal actually heals and fires `heal`.
    const player = makeEntity([{ ...propheticDrain }, { ...healWrath }], {
      power: 100,
      hp: 1,
      maxhp: 100000,
    });
    const enemy = makeEntity([], { power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);
    // Pre-stack one Life Siphon so the drain heal is non-zero and triggers heal-wrath.
    player.buffs.push({ ...lifeSiphon, stacks: 1, uniqueId: 'pre-siphon' } as unknown as Buff);

    // mark1: Fleeting (threshold power*2.25 = 225). mark2: Mark of Pain
    // (threshold power*11.25 = 1125). A small hit fulfils ONLY mark1; the drain
    // heal -> heal-wrath damage then fulfils mark2 INSIDE drain's subtree.
    applyMark(markOfFleeting, 1, player, enemy, state);
    applyMark(doomedFate, 1, player, enemy, state);
    const smallHit: Technique = {
      name: 'Small Hit',
      icon: '',
      type: 'none',
      realm: 'qiCondensation',
      effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }], // 300 dmg
    };
    executeTechnique(smallHit, player, enemy, makeRoundState(), state, 'combat.round.1');
    // Start 1 (pre) + mark1 + mark2 = 3.
    expect(siphonStacks(player)).toBe(3);
  });

  test('ALL: 2 Fleeting + 3 Unraveling + 3 Ruin, single hit', () => {
    const player = makeEntity([{ ...propheticDrain }], { power: 100 });
    const enemy = makeEntity([], { power: 1, hp: 100000000, maxhp: 100000000 });
    const state = makeCombatState(player, enemy);
    applyMark(markOfFleeting, 2, player, enemy, state);
    applyMark(markOfUnraveling, 3, player, enemy, state);
    applyMark(markOfRuin, 3, player, enemy, state);
    bigHit(player, enemy, state);
    expect(siphonStacks(player)).toBeGreaterThanOrEqual(5);
  });
});
