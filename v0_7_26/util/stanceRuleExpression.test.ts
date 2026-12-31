import { describe, expect, it } from 'vitest';
import { evalExp } from './evalExpNoFloor';
import {
  prepareStanceExpression,
  RULE_VAR_PREFIX,
  testStanceExpression,
} from './stanceRuleExpression';
import {
  conditionFromStoredRule,
  editableRuleBlocks,
  formatRuleBlocksText,
  ruleBlocksToExpression,
  ruleGroupsToExpression,
  stanceExpressionInputs,
} from './storedRuleUtils';
import type { RuleBlocks } from '../types/entity';

const inputs = stanceExpressionInputs([
  'Blood Reservoir',
  'Blood Corruption',
  'Health',
  'Enemy Health',
  'Round',
]);
const ratio = { name: 'ratio', expression: 'Blood_Reservoir / max(1, Blood_Corruption)' };

describe('stance expressions', () => {
  it('checks formulas, expands exact symbols and tests each base input independently', () => {
    const prepared = prepareStanceExpression(
      'scaled < 5 && ratio > 1&&hp<target.hp\n||round==10',
      [{ name: 'scaled', expression: 'ratio * 2' }, ratio],
      inputs,
    );
    if ('error' in prepared) throw new Error(prepared.error);
    expect(prepared.inputs.sort()).toEqual([
      'Blood_Corruption',
      'Blood_Reservoir',
      'hp',
      'round',
      'target.hp',
    ]);
    const values = { Blood_Reservoir: 9, Blood_Corruption: 4, hp: 15, 'target.hp': 20 };
    expect(testStanceExpression(prepared, values)).toEqual({
      matches: true,
      variables: [
        { name: 'ratio', value: 2.25 },
        { name: 'scaled', value: 4.5 },
      ],
    });
    expect(testStanceExpression(prepared, { ...values, hp: 20 }).matches).toBe(false);
    expect(testStanceExpression(prepared, { ...values, Blood_Reservoir: 10 }).matches).toBe(false);
  });

  it('preserves groups when entering a direct rule and respects the active mode after reload', () => {
    const groups = editableRuleBlocks(undefined);
    const rule = editableRuleBlocks({ ...groups, vars: [ratio], expression: 'ratio >= 2.5' });
    expect(ruleGroupsToExpression(rule)).toBe('hp/maxhp < 0.5');
    const expression = ruleBlocksToExpression(rule);
    expect(evalExp(expression, { Blood_Reservoir: 5, Blood_Corruption: 2 })).toBe(1);
    expect(evalExp(expression, { hp: 1, maxhp: 10 })).toBe(0);
    expect(formatRuleBlocksText(rule)).toContain('ratio >= 2.5');
    expect(formatRuleBlocksText(rule)).toContain(ratio.expression);
    const restored = ruleBlocksToExpression({ ...rule, expression: undefined });
    expect(evalExp(restored, { hp: 1, maxhp: 10 })).toBe(1);
    expect(evalExp(restored, { hp: 5, maxhp: 10 })).toBe(0);
  });

  it('accepts variables on both sides of group comparisons with decimal values', () => {
    const rule: RuleBlocks = {
      vars: [ratio, { name: 'threshold', expression: 'round + 1' }],
      rootOperator: 'OR',
      blocks: [
        {
          conditions: [
            { condition: RULE_VAR_PREFIX + 'ratio', check: '>=', value: 2.5 },
            {
              condition: 'Blood Corruption',
              check: '<',
              value: 0,
              valueBuff: RULE_VAR_PREFIX + 'threshold',
              valueMultiplier: 2,
            },
          ],
        },
      ],
    };
    const expression = ruleBlocksToExpression(rule);
    const values = { round: 1, Blood_Reservoir: 5, Blood_Corruption: 2 };
    expect(evalExp(expression, values)).toBe(1);
    expect(evalExp(expression, { ...values, Blood_Reservoir: 4 })).toBe(0);
    expect(evalExp(expression, { ...values, Blood_Reservoir: 12, Blood_Corruption: 4 })).toBe(0);
  });

  it.each([
    '',
    'hp = 1',
    'hp +',
    'hp maxhp',
    'unknown',
    'target.unknown',
    'target.constructor',
    'round()',
    'max()',
    '1; 2',
    '{rng}',
    'sqrt(1, 2)',
    'min(hp, 5) + [1]',
  ])('rejects invalid formula or rule %s', (expression) => {
    expect(prepareStanceExpression(expression, [], inputs)).toHaveProperty('error');
    expect(prepareStanceExpression('true', [{ name: 'x', expression }], inputs)).toHaveProperty(
      'error',
    );
  });

  it('rejects duplicate, shadowed, invalid and cyclic declarations', () => {
    for (const vars of [
      [ratio, ratio],
      [{ ...ratio, name: 'hp' }],
      [{ ...ratio, name: 'max' }],
      [{ ...ratio, name: '2cool' }],
      [{ ...ratio, expression: 'ratio + 1' }],
      [
        { name: 'x', expression: 'y' },
        { name: 'y', expression: 'x' },
      ],
    ]) {
      expect(prepareStanceExpression('true', vars, inputs)).toHaveProperty('error');
    }
    expect(conditionFromStoredRule({ kind: 'conditional', expression: 'hp = 8' })).toBe('0');
  });

  it('applies the same flooring as combat only at the final result', () => {
    const prepared = prepareStanceExpression('ratio', [ratio], inputs);
    if ('error' in prepared) throw new Error(prepared.error);
    const values = { Blood_Reservoir: 1, Blood_Corruption: 2 };
    expect(testStanceExpression(prepared, values)).toEqual({
      matches: false,
      variables: [{ name: 'ratio', value: 0.5 }],
    });
  });
});
