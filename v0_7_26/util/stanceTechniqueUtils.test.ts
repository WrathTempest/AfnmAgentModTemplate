import { describe, expect, test } from 'vitest';
import { getNextRotationPosition } from './getNextRotationPosition';
import { getTechniqueSlots } from './getTechniqueSlots';
import { getBuffEffectsPriority, getTechniquePriority } from './getTechniquePriority';
import type { StoredStance } from '../types/entity';
import type { Buff, BuffEffect } from '../types/buff';
import type { Technique, TechniqueEffect } from '../types/technique';
import type { Scaling } from '../types/stat';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const s = (value: number): Scaling => ({ value, stat: undefined });

const makeBuff = (beforeTechniqueEffects: BuffEffect[] = []): Buff => ({
  name: '',
  icon: '',
  canStack: false,
  stats: undefined,
  beforeTechniqueEffects,
  stacks: 0,
});

const makeTechnique = (effects: TechniqueEffect[]): Technique => ({
  name: 'test',
  icon: '',
  type: 'none',
  effects,
});

const rotationStance = (position: number): StoredStance => ({
  name: '',
  techniques: [],
  stanceRule: { kind: 'rotation', position },
});

const plainStance = (): StoredStance => ({ name: '', techniques: [] });

const openerStance = (position: number): StoredStance => ({
  name: '',
  techniques: [],
  stanceRule: { kind: 'opener', position },
});

// ---------------------------------------------------------------------------
// getNextRotationPosition
// ---------------------------------------------------------------------------

describe('getNextRotationPosition', () => {
  test('returns 0 for empty stance list', () => {
    expect(getNextRotationPosition([])).toBe(0);
  });

  test('returns 0 when no stances have rotation rules', () => {
    expect(getNextRotationPosition([plainStance(), plainStance()])).toBe(0);
  });

  test('returns 1 when position 0 is taken', () => {
    expect(getNextRotationPosition([rotationStance(0)])).toBe(1);
  });

  test('returns 2 when positions 0 and 1 are taken', () => {
    expect(getNextRotationPosition([rotationStance(0), rotationStance(1)])).toBe(2);
  });

  test('fills gap: returns 1 when positions 0 and 2 are taken', () => {
    expect(getNextRotationPosition([rotationStance(0), rotationStance(2)])).toBe(1);
  });

  test('ignores non-rotation stance rules', () => {
    // opener stances with positions 0 and 1 should not block rotation positions
    expect(getNextRotationPosition([openerStance(0), openerStance(1)])).toBe(0);
  });

  test('only rotation-kind stances occupy rotation positions', () => {
    // One rotation stance at 0, one opener stance at 1 — next rotation is 1 (opener at 1 does not count)
    expect(getNextRotationPosition([rotationStance(0), openerStance(1)])).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// getTechniqueSlots
// ---------------------------------------------------------------------------

describe('getTechniqueSlots', () => {
  test('mundane has 2 slots', () => {
    expect(getTechniqueSlots('mundane')).toBe(2);
  });

  test('bodyForging has 3 slots', () => {
    expect(getTechniqueSlots('bodyForging')).toBe(3);
  });

  test('coreFormation has 6 slots', () => {
    expect(getTechniqueSlots('coreFormation')).toBe(6);
  });

  test('soulAscension has 11 slots', () => {
    expect(getTechniqueSlots('soulAscension')).toBe(11);
  });

  test('slots grow by 1 per realm step', () => {
    expect(getTechniqueSlots('meridianOpening')).toBe(4);
    expect(getTechniqueSlots('qiCondensation')).toBe(5);
    expect(getTechniqueSlots('pillarCreation')).toBe(7);
    expect(getTechniqueSlots('lifeFlourishing')).toBe(8);
    expect(getTechniqueSlots('worldShaping')).toBe(9);
    expect(getTechniqueSlots('innerGenesis')).toBe(10);
  });
});

// ---------------------------------------------------------------------------
// getBuffEffectsPriority
// ---------------------------------------------------------------------------

describe('getBuffEffectsPriority', () => {
  test('returns 3 (default) for empty effect list', () => {
    expect(getBuffEffectsPriority([])).toBe(3);
  });

  test('pure damage → priority 5 (offensive)', () => {
    const effects: BuffEffect[] = [{ kind: 'damage', amount: s(10) }];
    expect(getBuffEffectsPriority(effects)).toBe(5);
  });

  test('pure heal → priority 2 (defensive)', () => {
    const effects: BuffEffect[] = [{ kind: 'heal', amount: s(10) }];
    expect(getBuffEffectsPriority(effects)).toBe(2);
  });

  test('pure barrier → priority 2 (defensive)', () => {
    const effects: BuffEffect[] = [{ kind: 'barrier', amount: s(10) }];
    expect(getBuffEffectsPriority(effects)).toBe(2);
  });

  test('pure buffSelf → priority 1 (support)', () => {
    const effects: BuffEffect[] = [{ kind: 'buffSelf', amount: s(1), buff: makeBuff() }];
    expect(getBuffEffectsPriority(effects)).toBe(1);
  });

  test('heal + buffSelf → priority 3 (defensive + support)', () => {
    const effects: BuffEffect[] = [
      { kind: 'heal', amount: s(10) },
      { kind: 'buffSelf', amount: s(1), buff: makeBuff() },
    ];
    expect(getBuffEffectsPriority(effects)).toBe(3);
  });

  test('damage + buffSelf → priority 4 (offensive + support)', () => {
    const effects: BuffEffect[] = [
      { kind: 'damage', amount: s(10) },
      { kind: 'buffSelf', amount: s(1), buff: makeBuff() },
    ];
    expect(getBuffEffectsPriority(effects)).toBe(4);
  });

  test('damage + heal → priority 4 (offensive + defensive)', () => {
    const effects: BuffEffect[] = [
      { kind: 'damage', amount: s(10) },
      { kind: 'heal', amount: s(5) },
    ];
    expect(getBuffEffectsPriority(effects)).toBe(4);
  });

  test('cleanseToxicity counts as heal → priority 2', () => {
    const effects: BuffEffect[] = [{ kind: 'cleanseToxicity', amount: s(1) }];
    expect(getBuffEffectsPriority(effects)).toBe(2);
  });

  test('trigger counts as damage → priority 5', () => {
    const effects: BuffEffect[] = [{ kind: 'trigger', triggerKey: 'hit', amount: s(1) }];
    expect(getBuffEffectsPriority(effects)).toBe(5);
  });

  test('add counts as buffSelf (support) → priority 1', () => {
    const effects: BuffEffect[] = [{ kind: 'add', amount: s(1) }];
    expect(getBuffEffectsPriority(effects)).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// getTechniquePriority
// ---------------------------------------------------------------------------

describe('getTechniquePriority', () => {
  test('returns 3 (default) for empty technique', () => {
    expect(getTechniquePriority(makeTechnique([]))).toBe(3);
  });

  test('damage effect → priority 5 (pure offensive)', () => {
    const effects: TechniqueEffect[] = [{ kind: 'damage', amount: s(10) }];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(5);
  });

  test('heal effect → priority 2 (pure defensive)', () => {
    const effects: TechniqueEffect[] = [{ kind: 'heal', amount: s(10) }];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(2);
  });

  test('barrier effect → priority 2 (pure defensive)', () => {
    const effects: TechniqueEffect[] = [{ kind: 'barrier', amount: s(10) }];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(2);
  });

  test('convertSelf effect → priority 1 (pure support)', () => {
    const effects: TechniqueEffect[] = [
      { kind: 'convertSelf', source: makeBuff(), target: makeBuff(), amount: s(1) },
    ];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(1);
  });

  test('repair effect → priority 1 (counts as buffSelf — pure support)', () => {
    const effects: TechniqueEffect[] = [
      { kind: 'repair', amount: s(1), group: 'barrier', rule: 'all' },
    ];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(1);
  });

  test('damage + heal → priority 4 (offensive + defensive)', () => {
    const effects: TechniqueEffect[] = [
      { kind: 'damage', amount: s(10) },
      { kind: 'heal', amount: s(5) },
    ];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(4);
  });

  test('buffSelf with neutral buff (no beforeTechniqueEffects) → priority 1 (pure support)', () => {
    const effects: TechniqueEffect[] = [{ kind: 'buffSelf', buff: makeBuff(), amount: s(1) }];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(1);
  });

  test('buffSelf with offensive buff (buff has damage onTechniqueEffect) → priority 5', () => {
    const offensiveBuff = makeBuff([{ kind: 'damage', amount: s(5) }]);
    const effects: TechniqueEffect[] = [{ kind: 'buffSelf', buff: offensiveBuff, amount: s(1) }];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(5);
  });

  test('buffSelf with defensive buff (buff has heal onTechniqueEffect) → priority 2', () => {
    const defensiveBuff = makeBuff([{ kind: 'heal', amount: s(5) }]);
    const effects: TechniqueEffect[] = [{ kind: 'buffSelf', buff: defensiveBuff, amount: s(1) }];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(2);
  });

  test('trigger effect → priority 5 (counts as damage)', () => {
    const effects: TechniqueEffect[] = [{ kind: 'trigger', triggerKey: 'hit', amount: s(1) }];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(5);
  });

  test('mergeSelf → priority 1 (pure support)', () => {
    const effects: TechniqueEffect[] = [
      {
        kind: 'mergeSelf',
        source: makeBuff(),
        sourceStacks: s(1),
        target: makeBuff(),
        targetStacks: s(1),
      },
    ];
    expect(getTechniquePriority(makeTechnique(effects))).toBe(1);
  });
});
