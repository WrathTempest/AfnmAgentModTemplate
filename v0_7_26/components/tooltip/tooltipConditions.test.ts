/**
 * Tests for describeTechniqueCondition, describeCraftingTechniqueCondition,
 * and getCraftingBuffsFromEffects.
 *
 * All functions are pure (or pure given a no-op callback) and produce deterministic
 * string output from typed input — making them safe to test without game-state mocks.
 */
import { describe, it, expect, vi } from 'vitest';
import { describeTechniqueCondition } from './describeTechniqueCondition';
import { describeCraftingTechniqueCondition } from './describeCraftingTechniqueCondition';
import { getCraftingBuffsFromEffects } from './craftingBuffUtils';
import type { Buff, TechniqueCondition, TechniqueEffectCondition } from '../../types/buff';
import type { CraftingTechniqueCondition, CraftingBuff } from '../../types/craftingBuff';
import type { CraftingTechniqueEffect } from '../../types';

// ---------------------------------------------------------------------------
// Minimal Buff fixture
// ---------------------------------------------------------------------------

const makeMinimalBuff = (name: string): Buff => ({
  name,
  icon: '',
  canStack: false,
  stacks: 0,
  stats: {},
});

// ---------------------------------------------------------------------------
// Minimal CraftingBuff fixture
// ---------------------------------------------------------------------------

const makeMinimalCraftingBuff = (name: string): CraftingBuff => ({
  name,
  icon: '',
  canStack: false,
  stacks: 0,
  stats: {},
  effects: [],
  displayLocation: 'none',
});

// ---------------------------------------------------------------------------
// describeTechniqueCondition
// ---------------------------------------------------------------------------

describe('describeTechniqueCondition', () => {
  const noopAddBuff = vi.fn();

  describe('chance kind', () => {
    it('returns the percentage chance template', () => {
      const cond: TechniqueCondition = { kind: 'chance', percentage: 50 };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe('<num>50%</num> chance to');
    });

    it('handles 100% chance', () => {
      const cond: TechniqueCondition = { kind: 'chance', percentage: 100 };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe('<num>100%</num> chance to');
    });

    it('handles 0% chance', () => {
      const cond: TechniqueCondition = { kind: 'chance', percentage: 0 };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe('<num>0%</num> chance to');
    });
  });

  describe('buff kind — self', () => {
    it('self more mode', () => {
      const cond: TechniqueCondition = { kind: 'buff', buff: 'self', count: 3, mode: 'more' };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if stacks is at least <num>3</num> then',
      );
    });

    it('self less mode', () => {
      const cond: TechniqueCondition = { kind: 'buff', buff: 'self', count: 2, mode: 'less' };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if stacks is less than <num>2</num> then',
      );
    });

    it('self equal mode', () => {
      const cond: TechniqueCondition = { kind: 'buff', buff: 'self', count: 1, mode: 'equal' };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe('if stacks is <num>1</num> then');
    });
  });

  describe('buff kind — named buff', () => {
    it('more mode references buff name', () => {
      const buff = makeMinimalBuff('Iron Body');
      const cond: TechniqueCondition = { kind: 'buff', buff, count: 5, mode: 'more' };
      const addBuff = vi.fn();
      const result = describeTechniqueCondition(cond, addBuff);
      expect(result).toBe('if <name>Iron Body</name> is at least <num>5</num> then');
      expect(addBuff).toHaveBeenCalledWith(buff, false);
    });

    it('less mode references buff name', () => {
      const buff = makeMinimalBuff('Iron Body');
      const cond: TechniqueCondition = { kind: 'buff', buff, count: 2, mode: 'less' };
      const addBuff = vi.fn();
      const result = describeTechniqueCondition(cond, addBuff);
      expect(result).toBe('if <name>Iron Body</name> is less than <num>2</num> then');
    });

    it('equal mode references buff name', () => {
      const buff = makeMinimalBuff('Iron Body');
      const cond: TechniqueCondition = { kind: 'buff', buff, count: 0, mode: 'equal' };
      const addBuff = vi.fn();
      const result = describeTechniqueCondition(cond, addBuff);
      expect(result).toBe('if <name>Iron Body</name> is <num>0</num> then');
    });

    it('hideBuff prevents addBuff call', () => {
      const buff = makeMinimalBuff('Iron Body');
      const cond: TechniqueCondition = {
        kind: 'buff',
        buff,
        count: 1,
        mode: 'equal',
        hideBuff: true,
      };
      const addBuff = vi.fn();
      describeTechniqueCondition(cond, addBuff);
      expect(addBuff).not.toHaveBeenCalled();
    });

    it('buff name with underscores is rendered with spaces', () => {
      const buff = makeMinimalBuff('Iron_Body');
      const cond: TechniqueCondition = { kind: 'buff', buff, count: 1, mode: 'equal' };
      const result = describeTechniqueCondition(cond, vi.fn());
      expect(result).toContain('<name>Iron Body</name>');
    });
  });

  describe('hp kind', () => {
    it('more mode', () => {
      const cond: TechniqueCondition = { kind: 'hp', percentage: 50, mode: 'more' };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if health is above <num>50%</num> then',
      );
    });

    it('less mode', () => {
      const cond: TechniqueCondition = { kind: 'hp', percentage: 30, mode: 'less' };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if health is below <num>30%</num> then',
      );
    });

    it('equal mode', () => {
      const cond: TechniqueCondition = { kind: 'hp', percentage: 100, mode: 'equal' };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if health is exactly <num>100%</num> then',
      );
    });

    it('describes an ally health condition', () => {
      const cond: TechniqueEffectCondition = {
        kind: 'hp',
        target: 'ally',
        percentage: 50,
        mode: 'less',
      };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        "if any ally's health is below <num>50%</num> then",
      );
    });
  });

  describe('condition kind', () => {
    it('returns tooltip when provided', () => {
      const cond: TechniqueCondition = {
        kind: 'condition',
        condition: 'stunned',
        tooltip: 'If stunned then',
      };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe('If stunned then');
    });

    it('returns empty string when tooltip is absent', () => {
      const cond: TechniqueCondition = { kind: 'condition', condition: 'stunned' };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe('');
    });
  });

  describe('inventoryItem kind', () => {
    it('more mode', () => {
      const cond: TechniqueCondition = {
        kind: 'inventoryItem',
        itemName: 'Tonic',
        count: 3,
        mode: 'more',
      };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if <itm>Tonic</itm> is at least <num>3</num> then',
      );
    });

    it('less mode', () => {
      const cond: TechniqueCondition = {
        kind: 'inventoryItem',
        itemName: 'Tonic',
        count: 1,
        mode: 'less',
      };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if <itm>Tonic</itm> is less than <num>1</num> then',
      );
    });

    it('equal mode', () => {
      const cond: TechniqueCondition = {
        kind: 'inventoryItem',
        itemName: 'Tonic',
        count: 0,
        mode: 'equal',
      };
      expect(describeTechniqueCondition(cond, noopAddBuff)).toBe(
        'if <itm>Tonic</itm> is <num>0</num> then',
      );
    });
  });
});

// ---------------------------------------------------------------------------
// describeCraftingTechniqueCondition
// ---------------------------------------------------------------------------

describe('describeCraftingTechniqueCondition', () => {
  const noopAddBuff = vi.fn();

  describe('chance kind', () => {
    it('returns the percentage chance template', () => {
      const cond: CraftingTechniqueCondition = { kind: 'chance', percentage: 25 };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        '<num>25%</num> chance to',
      );
    });
  });

  describe('buff kind — self', () => {
    it('more mode', () => {
      const cond: CraftingTechniqueCondition = {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'if stacks is at least <num>4</num> then',
      );
    });

    it('less mode', () => {
      const cond: CraftingTechniqueCondition = {
        kind: 'buff',
        buff: 'self',
        count: 2,
        mode: 'less',
      };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'if stacks is less than <num>2</num> then',
      );
    });

    it('equal mode', () => {
      const cond: CraftingTechniqueCondition = {
        kind: 'buff',
        buff: 'self',
        count: 1,
        mode: 'equal',
      };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'if stacks is <num>1</num> then',
      );
    });
  });

  describe('buff kind — named crafting buff', () => {
    it('more mode references buff name and calls addBuff', () => {
      const buff = makeMinimalCraftingBuff('Refined Focus');
      const cond: CraftingTechniqueCondition = { kind: 'buff', buff, count: 3, mode: 'more' };
      const addBuff = vi.fn();
      const result = describeCraftingTechniqueCondition(cond, addBuff);
      expect(result).toBe('if <name>Refined Focus</name> is at least <num>3</num> then');
      expect(addBuff).toHaveBeenCalledWith(buff);
    });

    it('less mode', () => {
      const buff = makeMinimalCraftingBuff('Refined Focus');
      const cond: CraftingTechniqueCondition = { kind: 'buff', buff, count: 1, mode: 'less' };
      const result = describeCraftingTechniqueCondition(cond, vi.fn());
      expect(result).toBe('if <name>Refined Focus</name> is less than <num>1</num> then');
    });

    it('equal mode', () => {
      const buff = makeMinimalCraftingBuff('Refined Focus');
      const cond: CraftingTechniqueCondition = { kind: 'buff', buff, count: 0, mode: 'equal' };
      const result = describeCraftingTechniqueCondition(cond, vi.fn());
      expect(result).toBe('if <name>Refined Focus</name> is <num>0</num> then');
    });
  });

  describe('pool kind', () => {
    it('more mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'pool', percentage: 60, mode: 'more' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If pool is above <num>60%</num> then',
      );
    });

    it('less mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'pool', percentage: 20, mode: 'less' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If pool is below <num>20%</num> then',
      );
    });
  });

  describe('perfection kind', () => {
    it('more mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'perfection', percentage: 75, mode: 'more' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If perfection is above <num>75%</num> then',
      );
    });

    it('less mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'perfection', percentage: 30, mode: 'less' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If perfection is below <num>30%</num> then',
      );
    });
  });

  describe('stability kind', () => {
    it('more mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'stability', percentage: 80, mode: 'more' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If stability is above <num>80%</num> then',
      );
    });

    it('less mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'stability', percentage: 40, mode: 'less' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If stability is below <num>40%</num> then',
      );
    });
  });

  describe('completion kind', () => {
    it('more mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'completion', percentage: 90, mode: 'more' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If completion is above <num>90%</num> then',
      );
    });

    it('less mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'completion', percentage: 10, mode: 'less' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If completion is below <num>10%</num> then',
      );
    });
  });

  describe('toxicity kind', () => {
    it('more mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'toxicity', percentage: 50, mode: 'more' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If toxicity is above <num>50%</num> then',
      );
    });

    it('less mode', () => {
      const cond: CraftingTechniqueCondition = { kind: 'toxicity', percentage: 25, mode: 'less' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe(
        'If toxicity is below <num>25%</num> then',
      );
    });
  });

  describe('condition kind', () => {
    it('returns "If <condition> then" string', () => {
      const cond: CraftingTechniqueCondition = { kind: 'condition', condition: 'overheated' };
      expect(describeCraftingTechniqueCondition(cond, noopAddBuff)).toBe('If overheated then');
    });
  });
});

// ---------------------------------------------------------------------------
// getCraftingBuffsFromEffects
// ---------------------------------------------------------------------------

describe('getCraftingBuffsFromEffects', () => {
  it('returns empty array for undefined input', () => {
    expect(getCraftingBuffsFromEffects(undefined)).toEqual([]);
  });

  it('returns empty array for empty effects list', () => {
    expect(getCraftingBuffsFromEffects([])).toEqual([]);
  });

  it('extracts buffs from createBuff effects', () => {
    const buff = makeMinimalCraftingBuff('Test Buff');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'createBuff', buff } as CraftingTechniqueEffect,
    ];
    expect(getCraftingBuffsFromEffects(effects)).toEqual([buff]);
  });

  it('ignores effects that are not createBuff', () => {
    const effects: CraftingTechniqueEffect[] = [
      {
        kind: 'completion',
        amount: { value: 10, stat: undefined },
      } as unknown as CraftingTechniqueEffect,
    ];
    expect(getCraftingBuffsFromEffects(effects)).toEqual([]);
  });

  it('extracts multiple buffs from multiple createBuff effects', () => {
    const buff1 = makeMinimalCraftingBuff('Buff One');
    const buff2 = makeMinimalCraftingBuff('Buff Two');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'createBuff', buff: buff1 } as CraftingTechniqueEffect,
      { kind: 'createBuff', buff: buff2 } as CraftingTechniqueEffect,
    ];
    const result = getCraftingBuffsFromEffects(effects);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe(buff1);
    expect(result[1]).toBe(buff2);
  });

  it('skips createBuff effects with no buff attached', () => {
    const buff = makeMinimalCraftingBuff('Valid Buff');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'createBuff' } as CraftingTechniqueEffect,
      { kind: 'createBuff', buff } as CraftingTechniqueEffect,
    ];
    const result = getCraftingBuffsFromEffects(effects);
    expect(result).toHaveLength(1);
    expect(result[0]).toBe(buff);
  });

  it('handles mixed effect types and extracts only buffs', () => {
    const buff = makeMinimalCraftingBuff('Mixed Buff');
    const effects: CraftingTechniqueEffect[] = [
      {
        kind: 'completion',
        amount: { value: 5, stat: undefined },
      } as unknown as CraftingTechniqueEffect,
      { kind: 'createBuff', buff } as CraftingTechniqueEffect,
      {
        kind: 'completion',
        amount: { value: 10, stat: undefined },
      } as unknown as CraftingTechniqueEffect,
    ];
    const result = getCraftingBuffsFromEffects(effects);
    expect(result).toEqual([buff]);
  });
});
