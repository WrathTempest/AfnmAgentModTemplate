import { describe, it, expect } from 'vitest';
import { getBuffsFromEffects, isBuffAlreadyActive } from './itemBuffUtils';
import { Buff } from '../types/buff';
import { CombatEntity } from '../types/entity';
import { TechniqueEffect } from '../types/technique';
import { emberFlamePill, emberFlamePillS } from '../data/items/pills/combatPills/emberflamePill';

const makeBuff = (name: string, canStack = false): Buff =>
  ({
    name,
    icon: '',
    canStack,
    stats: undefined,
    stacks: 1,
  }) as unknown as Buff;

const makeEntity = (buffs: Buff[]): CombatEntity => ({ buffs }) as unknown as CombatEntity;

describe('getBuffsFromEffects', () => {
  it('returns empty array for undefined effects', () => {
    expect(getBuffsFromEffects(undefined)).toEqual([]);
  });

  it('returns empty array for empty effects', () => {
    expect(getBuffsFromEffects([])).toEqual([]);
  });

  it('extracts buffs from buffSelf effects', () => {
    const buff = makeBuff('Shield');
    const effect: TechniqueEffect = { kind: 'buffSelf', buff } as TechniqueEffect;
    const result = getBuffsFromEffects([effect]);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Shield');
  });

  it('ignores non-buffSelf effects', () => {
    const effect: TechniqueEffect = {
      kind: 'damage',
      amount: { value: 1, stat: undefined },
    } as unknown as TechniqueEffect;
    expect(getBuffsFromEffects([effect])).toEqual([]);
  });

  it('collects multiple buffSelf effects', () => {
    const buff1 = makeBuff('BuffA');
    const buff2 = makeBuff('BuffB');
    const effects: TechniqueEffect[] = [
      { kind: 'buffSelf', buff: buff1 } as TechniqueEffect,
      { kind: 'buffSelf', buff: buff2 } as TechniqueEffect,
    ];
    const result = getBuffsFromEffects(effects);
    expect(result.map((b) => b.name)).toEqual(['BuffA', 'BuffB']);
  });

  it('handles mixed effects — only returns buffSelf buffs', () => {
    const buff = makeBuff('OnlyMe');
    const effects: TechniqueEffect[] = [
      { kind: 'heal', amount: { value: 10, stat: undefined } } as unknown as TechniqueEffect,
      { kind: 'buffSelf', buff } as TechniqueEffect,
    ];
    const result = getBuffsFromEffects(effects);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('OnlyMe');
  });
});

describe('isBuffAlreadyActive', () => {
  it('returns false for undefined buffs', () => {
    expect(isBuffAlreadyActive(undefined, makeEntity([]))).toBe(false);
  });

  it('returns false for empty buffs array', () => {
    expect(isBuffAlreadyActive([], makeEntity([]))).toBe(false);
  });

  it('returns false when non-stacking buff is not present on entity', () => {
    const buff = makeBuff('Shield', false);
    expect(isBuffAlreadyActive([buff], makeEntity([]))).toBe(false);
  });

  it('returns true when non-stacking buff is already active with stacks > 0', () => {
    const buff = makeBuff('Shield', false);
    const activeBuff = { ...buff, stacks: 1 };
    expect(isBuffAlreadyActive([buff], makeEntity([activeBuff]))).toBe(true);
  });

  it('blocks a non-stacking pill when a different rarity with the same buff name is active', () => {
    const normalBuff = getBuffsFromEffects(emberFlamePill.effects)[0];
    const sublimeBuff = getBuffsFromEffects(emberFlamePillS.effects);
    expect(normalBuff).toBeDefined();
    expect(isBuffAlreadyActive(sublimeBuff, makeEntity([{ ...normalBuff!, stacks: 1 }]))).toBe(
      true,
    );
  });

  it('returns false when non-stacking buff is present but stacks = 0', () => {
    const buff = makeBuff('Shield', false);
    const inactiveBuff = { ...buff, stacks: 0 };
    expect(isBuffAlreadyActive([buff], makeEntity([inactiveBuff]))).toBe(false);
  });

  it('returns false when buff canStack = true even if already active', () => {
    const buff = makeBuff('PowerBuff', true);
    const activeBuff = { ...buff, stacks: 3 };
    expect(isBuffAlreadyActive([buff], makeEntity([activeBuff]))).toBe(false);
  });

  it('returns false when non-stacking buff has allowMultipleInstances even if already active', () => {
    // Mirrors Formation Knot: canStack=false but each use creates a fresh instance.
    const buff = { ...makeBuff('Formation: Knot', false), allowMultipleInstances: true };
    const activeBuff = { ...buff, stacks: 1 };
    expect(isBuffAlreadyActive([buff], makeEntity([activeBuff]))).toBe(false);
  });

  it('returns false when at least one buff in list allows multiple instances even if others would block', () => {
    const stackable = makeBuff('Stackable', true);
    const multiInstance = { ...makeBuff('Knot', false), allowMultipleInstances: true };
    // Neither entry should block; the allowMultipleInstances entry in particular must
    // not report active even when the entity has a live instance of it.
    const activeMulti = { ...multiInstance, stacks: 1 };
    expect(isBuffAlreadyActive([stackable, multiInstance], makeEntity([activeMulti]))).toBe(false);
  });

  it('still returns true for non-stacking buffs that do not allow multiple instances', () => {
    const buff = makeBuff('UniqueBuff', false);
    const activeBuff = { ...buff, stacks: 1 };
    expect(isBuffAlreadyActive([buff], makeEntity([activeBuff]))).toBe(true);
  });

  it('returns true when at least one non-stacking buff in list is already active', () => {
    const buffA = makeBuff('Buff A', false);
    const buffB = makeBuff('Buff B', false);
    const activeB = { ...buffB, stacks: 1 };
    expect(isBuffAlreadyActive([buffA, buffB], makeEntity([activeB]))).toBe(true);
  });

  it('returns false when all non-stacking buffs are inactive', () => {
    const buff = makeBuff('Shield', false);
    const otherBuff = { ...makeBuff('Other', false), stacks: 1 };
    expect(isBuffAlreadyActive([buff], makeEntity([otherBuff]))).toBe(false);
  });
});
