/**
 * Tests for `selectNextStoredStance`, the shared stance-selector used by both
 * the player and enemies that mirror a player-style rotation.
 *
 * Covers max-count handling for conditional stances and conditional cycles.
 * A capped stance counts when it is used, while a capped cycle falls through
 * once its activation limit is reached.
 */

import { describe, it, expect } from 'vitest';
import {
  recordConditionalStanceUse,
  selectNextStoredStance,
  selectResolvedStoredStance,
} from './playerStanceHandling';
import type {
  ConditionalCycle,
  ConditionalStoredRule,
  ConditionalRotationStoredRule,
  RotationStoredRule,
  StoredStance,
} from '../types/entity';
import type { PlayerStanceData } from '../types/combat';

const makeRotationStance = (name: string, position: number): StoredStance => ({
  name,
  techniques: [],
  stanceRule: { kind: 'rotation', position } as RotationStoredRule,
});

const makeCycleStance = (name: string, position: number, cycleId: string): StoredStance => ({
  name,
  techniques: [],
  stanceRule: {
    kind: 'conditionalRotation',
    position,
    cycleId,
  } as ConditionalRotationStoredRule,
});

const makeData = (): PlayerStanceData => ({
  playerStanceIndex: 0,
  usedPlayerStanceOpeners: [],
  lastPlayerStance: '',
});

/**
 * Health condition expression evaluates `hp/maxhp < value`. Provide a
 * fully-wounded player so the cycle matches deterministically without
 * dragging the full combat entity graph into the test.
 */
const alwaysTrueVars: Record<string, number> = {
  hp: 1,
  maxhp: 100,
};

const alwaysMatchingCycle = (id: string, maxCount?: number): ConditionalCycle => ({
  id,
  name: id,
  position: 0,
  blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 100 }] }],
  rootOperator: 'AND',
  maxCount,
});

it('rechecks named and direct stance and cycle conditions with live values', () => {
  const vars = [{ name: 'ratio', expression: 'Blood_Reservoir / max(1, Blood_Corruption)' }];
  const cycle = { ...alwaysMatchingCycle('blood'), vars, expression: 'ratio >= 2.5' };
  const stances: StoredStance[] = [
    {
      name: 'Cleanse',
      techniques: [],
      stanceRule: { kind: 'conditional', vars, expression: 'ratio < 2', maxCount: 1 },
    },
    makeCycleStance('Blood', 0, 'blood'),
    makeRotationStance('Default', 0),
  ];
  const data = makeData();
  const select = (reservoir: number) =>
    selectNextStoredStance(stances, [cycle], data, {
      Blood_Corruption: 10,
      Blood_Reservoir: reservoir,
      ...alwaysTrueVars,
    })?.name;
  expect(select(19)).toBe('Cleanse');
  expect(select(24)).toBe('Default');
  expect(select(25)).toBe('Blood');
  data.usedConditionalStanceCounts = { 0: 1 };
  expect(select(19)).toBe('Default');
});

describe('selectNextStoredStance ConditionalCycle.maxCount', () => {
  it('fires cycle stances and increments the cycle counter on each activation', () => {
    const cycle = alwaysMatchingCycle('cycleA');
    const stances = [makeCycleStance('cycleA-1', 0, 'cycleA')];
    const data = makeData();

    const first = selectNextStoredStance(stances, [cycle], data, alwaysTrueVars);
    expect(first?.name).toBe('cycleA-1');
    expect(data.usedConditionalCycleCounts?.['cycleA']).toBe(1);

    // Re-running with a fresh stance index yields another activation and bumps count.
    data.playerStanceIndex = 0;
    selectNextStoredStance(stances, [cycle], data, alwaysTrueVars);
    expect(data.usedConditionalCycleCounts?.['cycleA']).toBe(2);
  });

  it('skips cycle once maxCount activations reached and falls through to default rotation', () => {
    const cycle = alwaysMatchingCycle('cycleA', 2);
    const stances = [
      makeCycleStance('cycleA-1', 0, 'cycleA'),
      makeRotationStance('rotation-1', 0),
    ];
    const data = makeData();

    // Two activations allowed.
    selectNextStoredStance(stances, [cycle], data, alwaysTrueVars);
    data.playerStanceIndex = 0;
    selectNextStoredStance(stances, [cycle], data, alwaysTrueVars);

    expect(data.usedConditionalCycleCounts?.['cycleA']).toBe(2);

    // Third call must skip cycleA and pick the rotation stance.
    data.playerStanceIndex = 0;
    const third = selectNextStoredStance(stances, [cycle], data, alwaysTrueVars);
    expect(third?.name).toBe('rotation-1');
    // Counter must not advance once the cap is reached.
    expect(data.usedConditionalCycleCounts?.['cycleA']).toBe(2);
  });

  it('unlimited cycle (maxCount undefined) never gets skipped', () => {
    const cycle = alwaysMatchingCycle('cycleA'); // no maxCount
    const stances = [makeCycleStance('cycleA-1', 0, 'cycleA')];
    const data = makeData();

    for (let i = 0; i < 5; i++) {
      data.playerStanceIndex = 0;
      const next = selectNextStoredStance(stances, [cycle], data, alwaysTrueVars);
      expect(next?.name).toBe('cycleA-1');
    }
    expect(data.usedConditionalCycleCounts?.['cycleA']).toBe(5);
  });

  it('cycles are evaluated in order, so a later cycle wins once the earlier one is capped', () => {
    const capped = alwaysMatchingCycle('capped', 1);
    const later = alwaysMatchingCycle('later');
    const stances = [
      makeCycleStance('capped-1', 0, 'capped'),
      makeCycleStance('later-1', 0, 'later'),
    ];
    const data = makeData();

    const first = selectNextStoredStance(stances, [capped, later], data, alwaysTrueVars);
    expect(first?.name).toBe('capped-1');
    expect(data.usedConditionalCycleCounts?.['capped']).toBe(1);

    // Now capped should be skipped and "later" should win.
    data.playerStanceIndex = 0;
    const second = selectNextStoredStance(stances, [capped, later], data, alwaysTrueVars);
    expect(second?.name).toBe('later-1');
    expect(data.usedConditionalCycleCounts?.['later']).toBe(1);
  });
});

describe('selectNextStoredStance ConditionalStoredRule.maxCount', () => {
  it('counts actual uses instead of repeated selections before a use', () => {
    const conditional: StoredStance = {
      name: 'conditional',
      techniques: [],
      stanceRule: {
        kind: 'conditional',
        blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 100 }] }],
        rootOperator: 'AND',
        maxCount: 4,
      } satisfies ConditionalStoredRule,
    };
    const stances = [conditional, makeRotationStance('fallback', 0)];
    const data = makeData();

    // Re-selecting before combat executes the stance must not spend its limit.
    expect(selectNextStoredStance(stances, [], data, alwaysTrueVars)?.name).toBe('conditional');
    expect(selectNextStoredStance(stances, [], data, alwaysTrueVars)?.name).toBe('conditional');
    expect(data.usedConditionalStanceCounts?.[0]).toBeUndefined();

    for (let use = 0; use < 4; use++) {
      const selected = selectNextStoredStance(stances, [], data, alwaysTrueVars);
      expect(selected?.name).toBe('conditional');
      recordConditionalStanceUse(
        stances,
        { name: selected!.name, techniques: [], storedStanceIndex: 0 },
        data,
      );
    }

    expect(data.usedConditionalStanceCounts?.[0]).toBe(4);
    expect(selectNextStoredStance(stances, [], data, alwaysTrueVars)?.name).toBe('fallback');
    expect(data.usedConditionalStanceCounts?.[0]).toBe(4);
  });
});

it('executes the matching resolved stance for a mirrored style with duplicate names', () => {
  const rotation = makeRotationStance('Shared', 0);
  const conditional: StoredStance = {
    ...rotation,
    stanceRule: {
      kind: 'conditional',
      blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 100 }] }],
      maxCount: 1,
    },
  };
  const stored = [rotation, conditional];
  const resolved = stored.map(({ name }) => ({ name, techniques: [] }));
  const data = makeData();
  const selected = selectResolvedStoredStance(resolved, stored, [], data, alwaysTrueVars);
  expect(selected?.techniques).toBe(resolved[1].techniques);
  recordConditionalStanceUse(stored, selected!, data);
  const next = selectResolvedStoredStance(resolved, stored, [], data, alwaysTrueVars);
  expect(next?.techniques).toBe(resolved[0].techniques);
});
