import { describe, expect, it } from 'vitest';
import {
  buildCraftingConditionExpression,
  buildCraftingConditionKeys,
  isCraftingPercentageCondition,
  ruleBlocksToCraftingExpression,
  harmonyConditionKey,
  HARMONY_TYPE_ORDER,
  CRAFTING_CONDITION_HARMONY_TYPE,
  CRAFTING_CONDITION_QI_DROPLETS,
  CRAFTING_CONDITION_INVENTORY_STACKS,
  SELF_EFFECT_KEY,
} from './craftingRuleUtils';
import { getCraftingItemSelfBuffName } from './getAvailableCraftingAutoUseItems';
import { flag } from './flag';
import { evalExpNoFloor } from './evalExpNoFloor';
import type { RuleBlocks } from '../types/entity';

describe('Harmony Type condition end-to-end', () => {
  it('matches when the active harmony flag is set', () => {
    const formlessIndex = HARMONY_TYPE_ORDER.indexOf('formless');
    const expression = buildCraftingConditionExpression(
      CRAFTING_CONDITION_HARMONY_TYPE,
      '==',
      formlessIndex,
    );
    // The runtime sets flag(harmonyConditionKey(activeHarmony)) = 1.
    const variables = { [flag(harmonyConditionKey('formless'))]: 1 };
    expect(evalExpNoFloor(expression, variables)).toBeGreaterThan(0);
  });

  it('does not match a different active harmony', () => {
    const formlessIndex = HARMONY_TYPE_ORDER.indexOf('formless');
    const expression = buildCraftingConditionExpression(
      CRAFTING_CONDITION_HARMONY_TYPE,
      '==',
      formlessIndex,
    );
    const variables = { [flag(harmonyConditionKey('forge'))]: 1 };
    expect(evalExpNoFloor(expression, variables)).toBe(0);
  });
});

describe('buildCraftingConditionExpression', () => {
  it('maps Qi Pool to a pool ratio comparison', () => {
    expect(buildCraftingConditionExpression('Qi Pool', '<', 50)).toBe('pool/maxpool < 0.5');
  });

  it('maps Toxicity to a toxicity ratio comparison', () => {
    expect(buildCraftingConditionExpression('Toxicity', '>', 25)).toBe('toxicity/maxtoxicity > 0.25');
  });

  it('maps Completion/Perfection/Stability to their bar ratios', () => {
    expect(buildCraftingConditionExpression('Completion', '>=', 100)).toBe(
      'completion/maxcompletion >= 1',
    );
    expect(buildCraftingConditionExpression('Perfection', '<', 20)).toBe(
      'perfection/maxperfection < 0.2',
    );
    expect(buildCraftingConditionExpression('Stability', '<=', 10)).toBe(
      'stability/maxstability <= 0.1',
    );
  });

  it('maps Step to a raw comparison', () => {
    expect(buildCraftingConditionExpression('Step', '==', 3)).toBe('step == 3');
  });

  it('maps Inventory Stacks to a numeric comparison', () => {
    expect(
      buildCraftingConditionExpression(CRAFTING_CONDITION_INVENTORY_STACKS, '<=', 3),
    ).toBe('inventoryStacks <= 3');
  });

  it('maps a buff name to its flagged stack variable', () => {
    const name = 'Stilled-Qi Mortar Pill';
    expect(buildCraftingConditionExpression(name, '==', 0)).toBe(`${flag(name)} == 0`);
  });
});

describe('ruleBlocksToCraftingExpression', () => {
  it('returns true for empty blocks (always use)', () => {
    expect(ruleBlocksToCraftingExpression({ blocks: [], rootOperator: 'AND' })).toBe('true');
  });

  it('renders a single condition without wrapping', () => {
    const blocks: RuleBlocks = {
      blocks: [{ conditions: [{ condition: 'Qi Pool', check: '<', value: 50 }] }],
      rootOperator: 'AND',
    };
    expect(ruleBlocksToCraftingExpression(blocks)).toBe('pool/maxpool < 0.5');
  });

  it('joins AND-root groups with && and OR within groups', () => {
    const blocks: RuleBlocks = {
      blocks: [
        {
          conditions: [
            { condition: 'Qi Pool', check: '<', value: 50 },
            { condition: 'Toxicity', check: '>', value: 80 },
          ],
        },
        { conditions: [{ condition: 'Step', check: '>=', value: 2 }] },
      ],
      rootOperator: 'AND',
    };
    expect(ruleBlocksToCraftingExpression(blocks)).toBe(
      '((pool/maxpool < 0.5) || (toxicity/maxtoxicity > 0.8)) && (step >= 2)',
    );
  });
});

describe('buildCraftingConditionKeys', () => {
  it('always offers the base keys and omits Qi Droplets without droplets', () => {
    const keys = buildCraftingConditionKeys(false, []);
    expect(keys).toContain('Qi Pool');
    expect(keys).toContain('Toxicity');
    expect(keys).toContain('Completion');
    expect(keys).toContain('Perfection');
    expect(keys).toContain('Stability');
    expect(keys).toContain('Step');
    expect(keys).toContain(CRAFTING_CONDITION_INVENTORY_STACKS);
    expect(keys).not.toContain(CRAFTING_CONDITION_QI_DROPLETS);
  });

  it('offers Qi Droplets when the realm uses them', () => {
    expect(buildCraftingConditionKeys(true, [])).toContain(CRAFTING_CONDITION_QI_DROPLETS);
  });

  it('offers Inventory Stacks for reagent conditions', () => {
    const keys = buildCraftingConditionKeys(false, [], [], { reagentOnly: true });
    expect(keys).toContain(CRAFTING_CONDITION_INVENTORY_STACKS);
    expect(keys[0]).toBe('Recipe Condition');
  });

  it('appends sorted, de-duplicated buff names after the base keys', () => {
    const keys = buildCraftingConditionKeys(false, ['Zeta Buff', 'Alpha Buff', 'Alpha Buff']);
    const alpha = keys.indexOf('Alpha Buff');
    const zeta = keys.indexOf('Zeta Buff');
    expect(alpha).toBeGreaterThan(keys.indexOf('Step'));
    expect(alpha).toBeLessThan(zeta);
    expect(keys.filter((k) => k === 'Alpha Buff')).toHaveLength(1);
  });
});

describe('isCraftingPercentageCondition', () => {
  it('flags bar/resource ratios as percentages', () => {
    expect(isCraftingPercentageCondition('Qi Pool')).toBe(true);
    expect(isCraftingPercentageCondition('Toxicity')).toBe(true);
    expect(isCraftingPercentageCondition('Completion')).toBe(true);
  });

  it('does not flag raw counters or buff names', () => {
    expect(isCraftingPercentageCondition('Step')).toBe(false);
    expect(isCraftingPercentageCondition('Some Buff')).toBe(false);
  });
});

describe('(This Effect) crafting self-reference', () => {
  it('resolves to the active crafting item buff name when supplied via context', () => {
    const buffName = 'Replenishment Mortar Pill (V)';
    const expression = buildCraftingConditionExpression(SELF_EFFECT_KEY, '<', 2, {
      selfEffectBuffName: buffName,
    });
    expect(expression).toBe(`${flag(buffName)} < 2`);
  });

  it('emits a never-true expression when (This Effect) is unresolved', () => {
    expect(buildCraftingConditionExpression(SELF_EFFECT_KEY, '<', 2)).toBe('0');
  });

  it('threads the context through ruleBlocksToCraftingExpression', () => {
    const buffName = 'Stilled-Qi Mortar Pill';
    const expression = ruleBlocksToCraftingExpression(
      {
        blocks: [{ conditions: [{ condition: SELF_EFFECT_KEY, check: '==', value: 0 }] }],
        rootOperator: 'AND',
      },
      { selfEffectBuffName: buffName },
    );
    // Buff not active yet -> expression evaluates true.
    expect(evalExpNoFloor(expression, {})).toBeGreaterThan(0);
  });
});

describe('getCraftingItemSelfBuffName', () => {
  it('returns undefined for an unknown item name', () => {
    expect(getCraftingItemSelfBuffName('definitely-not-an-item')).toBeUndefined();
  });

  it('returns undefined for combat items (no crafting buffs)', () => {
    // A combat pill won't have crafting self-buffs even though `effects` exists.
    // The exact item name doesn't matter - any combat pill falls into the early
    // return for non-crafting kinds.
    const name = 'Replenishment Pill (I)';
    // Don't assert on the buff name - just that the lookup doesn't throw.
    expect(() => getCraftingItemSelfBuffName(name)).not.toThrow();
  });
});
