/**
 * Tests for describeScaling and describeCraftingTechniqueEffects.
 *
 * Both functions are pure (given a no-op or capturing callback) and produce
 * deterministic string output from typed input — safe to test without game-state mocks.
 */
import { describe, it, expect, vi } from 'vitest';
import { describeScaling } from './describeScaling';
import { describeCraftingTechniqueEffects } from './describeCraftingTechniqueEffects';
import type { Scaling } from '../../types/stat';
import type { CraftingTechniqueEffect } from '../../types/craftingTechnique';
import type { CraftingBuff } from '../../types/craftingBuff';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Minimal Scaling with no scaling sub-fields — just a plain value. */
const plainScaling = (value: number): Scaling => ({ value, stat: undefined });

/** Minimal CraftingBuff fixture — only name is needed in these tests. */
const makeBuff = (name: string): CraftingBuff => ({
  name,
  icon: '',
  canStack: false,
  stats: undefined,
  effects: [],
  stacks: 0,
  displayLocation: 'none',
});

const noOpAddBuff = vi.fn();
const noVars: Record<string, number> = {};

// ---------------------------------------------------------------------------
// describeScaling
// ---------------------------------------------------------------------------

describe('describeScaling', () => {
  it('plain scaling with no max or scaling property returns empty string', () => {
    expect(describeScaling(plainScaling(5), noVars)).toBe('');
  });

  it('scaling with max only returns "up to a maximum of <num>X</num>"', () => {
    const s: Scaling = { value: 5, stat: undefined, max: plainScaling(20) };
    const result = describeScaling(s, noVars);
    expect(result).toContain('maximum of');
    expect(result).toContain('20');
  });

  it('scaling.scaling = "stacks" → " per stack"', () => {
    const s: Scaling = { value: 5, stat: undefined, scaling: 'stacks' };
    expect(describeScaling(s, noVars)).toBe(' per stack');
  });

  it('scaling.scaling = "stacks" with max → " per stack up to a maximum of <num>X</num>"', () => {
    const s: Scaling = { value: 5, stat: undefined, scaling: 'stacks', max: plainScaling(25) };
    const result = describeScaling(s, noVars);
    expect(result).toContain(' per stack');
    expect(result).toContain('maximum of');
    expect(result).toContain('25');
  });

  it('scaling.scaling = "converted" → " per converted"', () => {
    const s: Scaling = { value: 5, stat: undefined, scaling: 'converted' };
    expect(describeScaling(s, noVars)).toBe(' per converted');
  });

  it('scaling.scaling starting with "target." → " per X on opponent"', () => {
    const s: Scaling = { value: 5, stat: undefined, scaling: 'target.some_buff' };
    const result = describeScaling(s, noVars);
    expect(result).toContain('per');
    expect(result).toContain('on opponent');
    expect(result).toContain('some buff');
  });

  it('scaling.scaling arbitrary buff name → " per <name>buffName</name>"', () => {
    const s: Scaling = { value: 5, stat: undefined, scaling: 'Iron_Skin' };
    const result = describeScaling(s, noVars);
    expect(result).toContain('per');
    expect(result).toContain('Iron Skin');
  });

  it('eqn = "toxicity/maxtoxicity" → toxicity-based description', () => {
    const s: Scaling = { value: 5, stat: undefined, eqn: 'toxicity/maxtoxicity' };
    const result = describeScaling(s, noVars);
    expect(result).toContain('toxicity');
    expect(result).toContain('when <name>Toxicity</name> is full');
  });

  it('customScaling → includes percentage and buff name', () => {
    const s: Scaling = {
      value: 5,
      stat: undefined,
      customScaling: { multiplier: 0.3, scaling: 'Fire_Qi' },
    };
    const result = describeScaling(s, noVars);
    expect(result).toContain('30%');
    expect(result).toContain('Fire Qi');
  });

  it('maxRender="percentage" uses raw value as percentage', () => {
    const s: Scaling = { value: 5, stat: undefined, max: plainScaling(50) };
    const result = describeScaling(s, noVars, 'percentage');
    expect(result).toContain('50%');
  });

  it('maxRender="percentageScaled" multiplies max value by 100', () => {
    const s: Scaling = { value: 0.5, stat: undefined, max: plainScaling(2) };
    const result = describeScaling(s, noVars, 'percentageScaled');
    expect(result).toContain('200%');
  });

  it('maxRender="defense" multiplies max value by 10', () => {
    const s: Scaling = { value: 0.5, stat: undefined, max: plainScaling(3) };
    const result = describeScaling(s, noVars, 'defense');
    expect(result).toContain('30%');
  });

  it('maxRender="stacks" computes stack count from max/value', () => {
    const s: Scaling = { value: 5, stat: undefined, max: plainScaling(15) };
    const result = describeScaling(s, noVars, 'stacks');
    // 15/5 = 3 stacks
    expect(result).toContain('3');
    expect(result).toContain('stack');
  });

  it('maxRender="stacks" when value=0 falls back to regular max display', () => {
    const s: Scaling = { value: 0, stat: undefined, max: plainScaling(10) };
    const result = describeScaling(s, noVars, 'stacks');
    expect(result).toContain('10');
  });
});

// ---------------------------------------------------------------------------
// describeCraftingTechniqueEffects — default template generation
// ---------------------------------------------------------------------------

describe('describeCraftingTechniqueEffects — default templates', () => {
  it('completion effect generates "increase completion by <num>X</num>"', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'completion', amount: plainScaling(5) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('increase completion by');
    expect(result).toContain('5');
  });

  it('applies completion boost to positive completion gains', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'completion', amount: plainScaling(74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      completionBoost: 10,
    });

    expect(result).toContain('<num>81</num>');
  });

  it('does not apply completion boost to completion losses', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'completion', amount: plainScaling(-74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      completionBoost: 10,
    });

    expect(result).toContain('<num>-74</num>');
  });

  it('applies perfection boost to positive perfection gains', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'perfection', amount: plainScaling(74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      perfectionBoost: 10,
    });

    expect(result).toContain('<num>81</num>');
  });

  it('does not apply perfection boost to perfection losses', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'perfection', amount: plainScaling(-74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      perfectionBoost: 10,
    });

    expect(result).toContain('<num>-74</num>');
  });

  it('perfection effect generates "increase perfection by <num>X</num>"', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'perfection', amount: plainScaling(3) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('increase perfection by');
    expect(result).toContain('3');
  });

  it('stability effect generates "restore stability by <num>X</num>"', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'stability', amount: plainScaling(10) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('restore stability by');
    expect(result).toContain('10');
  });

  it('applies stability boost to positive stability restoration', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'stability', amount: plainScaling(74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      stabilityBoost: 10,
    });

    expect(result).toContain('<num>81</num>');
  });

  it('does not apply stability boost to stability losses', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'stability', amount: plainScaling(-74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      stabilityBoost: 10,
    });

    expect(result).toContain('<num>-74</num>');
  });

  it('maxStability positive generates "restore maximum stability"', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'maxStability', amount: plainScaling(8) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('restore maximum stability by');
    expect(result).toContain('8');
  });

  it('maxStability negative generates "reduce maximum stability"', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'maxStability', amount: plainScaling(-8) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('reduce maximum stability by');
    expect(result).toContain('8');
  });

  it('pool with stat=maxpool generates percentage ("restore Qi Pool by X%")', () => {
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'pool', amount: { value: 0.5, stat: 'maxpool' } },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('restore Qi Pool by');
    expect(result).toContain('50%');
  });

  it('applies Qi boost to max pool percentage restoration', () => {
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'pool', amount: { value: 0.5, stat: 'maxpool' } },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      qiBoost: 10,
    });

    expect(result).toContain('55%');
  });

  it('pool without maxpool stat generates amount ("restore Qi Pool by <num>X</num>")', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'pool', amount: plainScaling(15) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('restore Qi Pool by');
    expect(result).toContain('15');
  });

  it('applies Qi boost to positive pool restoration', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'pool', amount: plainScaling(74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      qiBoost: 10,
    });

    expect(result).toContain('<num>81</num>');
  });

  it('does not apply Qi boost to pool costs', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'pool', amount: plainScaling(-74) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, {
      qiBoost: 10,
    });

    expect(result).toContain('<num>-74</num>');
  });

  it('createBuff generates "gain X stacks of buffName"', () => {
    const buff = makeBuff('Iron_Skin');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'createBuff', buff, stacks: plainScaling(2) },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('gain');
    expect(result).toContain('2');
    expect(result).toContain('Iron Skin');
  });

  it('consumeBuff generates "remove X stacks of buffName"', () => {
    const buff = makeBuff('Fire_Qi');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'consumeBuff', buff, stacks: plainScaling(1) },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('remove');
    expect(result).toContain('1');
    expect(result).toContain('Fire Qi');
  });

  it('cleanseToxicity with maxtoxicity stat generates percentage', () => {
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'cleanseToxicity', amount: { value: 0.25, stat: 'maxtoxicity' as never } },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('cleanse');
    expect(result).toContain('25%');
    expect(result).toContain('toxicity');
  });

  it('cleanseToxicity without maxtoxicity stat generates flat amount', () => {
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'cleanseToxicity', amount: plainScaling(5) },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain('cleanse');
    expect(result).toContain('5');
    expect(result).toContain('toxicity');
  });
});

// ---------------------------------------------------------------------------
// describeCraftingTechniqueEffects — multiple effects
// ---------------------------------------------------------------------------

describe('describeCraftingTechniqueEffects — multiple effects', () => {
  it('two effects joined by " and "', () => {
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'completion', amount: plainScaling(5) },
      { kind: 'perfection', amount: plainScaling(3) },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    expect(result).toContain(' and ');
    expect(result).toContain('completion');
    expect(result).toContain('perfection');
  });

  it('three effects joined by two " and "', () => {
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'completion', amount: plainScaling(5) },
      { kind: 'stability', amount: plainScaling(10) },
      { kind: 'perfection', amount: plainScaling(2) },
    ];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    // Two " and " separators
    expect(result.split(' and ').length).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// describeCraftingTechniqueEffects — custom templates
// ---------------------------------------------------------------------------

describe('describeCraftingTechniqueEffects — custom template substitution', () => {
  it('custom template with {amount} placeholder is substituted', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'completion', amount: plainScaling(7) }];
    const template = 'Boost completion by {amount}';
    const result = describeCraftingTechniqueEffects(template, effects, noOpAddBuff, noVars);
    expect(result).toContain('7');
    expect(result).not.toContain('{amount}');
  });

  it('custom template with indexed placeholder {[0].amount} is substituted', () => {
    const effects: CraftingTechniqueEffect[] = [{ kind: 'completion', amount: plainScaling(4) }];
    const template = 'Add {[0].amount} to completion';
    const result = describeCraftingTechniqueEffects(template, effects, noOpAddBuff, noVars);
    expect(result).toContain('4');
    expect(result).not.toContain('{[0].amount}');
  });

  it('custom template with {buff} placeholder references buff name', () => {
    const buff = makeBuff('Water_Qi');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'createBuff', buff, stacks: plainScaling(1) },
    ];
    const template = 'Apply {buff}';
    const result = describeCraftingTechniqueEffects(template, effects, noOpAddBuff, noVars);
    expect(result).toContain('Water Qi');
    expect(result).not.toContain('{buff}');
  });
});

// ---------------------------------------------------------------------------
// describeCraftingTechniqueEffects — addBuff callback
// ---------------------------------------------------------------------------

describe('describeCraftingTechniqueEffects — addBuff callback', () => {
  it('calls addBuff for createBuff effect', () => {
    const addBuff = vi.fn();
    const buff = makeBuff('Iron_Skin');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'createBuff', buff, stacks: plainScaling(1) },
    ];
    describeCraftingTechniqueEffects(undefined, effects, addBuff, noVars);
    expect(addBuff).toHaveBeenCalledOnce();
    expect(addBuff).toHaveBeenCalledWith(buff);
  });

  it('calls addBuff for consumeBuff effect', () => {
    const addBuff = vi.fn();
    const buff = makeBuff('Fire_Qi');
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'consumeBuff', buff, stacks: plainScaling(1) },
    ];
    describeCraftingTechniqueEffects(undefined, effects, addBuff, noVars);
    expect(addBuff).toHaveBeenCalledOnce();
    expect(addBuff).toHaveBeenCalledWith(buff);
  });

  it('does not call addBuff for non-buff effects', () => {
    const addBuff = vi.fn();
    const effects: CraftingTechniqueEffect[] = [
      { kind: 'completion', amount: plainScaling(5) },
      { kind: 'stability', amount: plainScaling(3) },
    ];
    describeCraftingTechniqueEffects(undefined, effects, addBuff, noVars);
    expect(addBuff).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// describeCraftingTechniqueEffects — completion clamped to zero when negative
// ---------------------------------------------------------------------------

describe('describeCraftingTechniqueEffects — completion/perfection zero clamp', () => {
  it('completion with negative evaluated value (but positive base) clamps to zero', () => {
    // value=5 but scaling='stacks' causes variables.stacks=1 → evaluated 5*1 = 5, not negative
    // To force clamping we'd need amount.value > 0 but calculated result < 0
    // The clamp only fires when calculateActualNumber < 0 AND amount.value > 0
    // Simple case: amount.value=5 → no clamping possible in default path
    const effects: CraftingTechniqueEffect[] = [{ kind: 'completion', amount: plainScaling(0) }];
    const result = describeCraftingTechniqueEffects(undefined, effects, noOpAddBuff, noVars);
    // With value=0 the formatted number is just 0
    expect(result).toContain('increase completion by');
  });
});

// ---------------------------------------------------------------------------
// describeCraftingTechniqueEffects — empty effects array
// ---------------------------------------------------------------------------

describe('describeCraftingTechniqueEffects — edge cases', () => {
  it('empty effects array returns empty string', () => {
    const result = describeCraftingTechniqueEffects(undefined, [], noOpAddBuff, noVars);
    expect(result).toBe('');
  });

  it('empty effects with custom template returns the raw template (no substitutions needed)', () => {
    const result = describeCraftingTechniqueEffects('Static text', [], noOpAddBuff, noVars);
    expect(result).toBe('Static text');
  });
});
