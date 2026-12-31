import { describe, it, expect, beforeAll } from 'vitest';
import {
  getRulePreviewText,
  isPercentageCondition,
  getConditionDisplayName,
  conditionFromStoredRule,
  conditionalComparisonToName,
  getRuleBlocks,
  editableRuleBlocks,
  ruleBlocksToExpression,
  formatRuleBlocksText,
  reconcileStanceRuleAssignment,
  BOOST_CONDITIONS,
  TARGET_PREFIX,
  INSTANCE_COUNT_PREFIX,
  SELF_EFFECT_KEY,
  CURRENT_REALM_CONDITION_VALUE,
  enemyRealmConditionOptions,
  enemyRealmConditionValueLabel,
} from './storedRuleUtils';
import {
  ConditionalRotationStoredRule,
  ConditionalStoredRule,
  OpenerStoredRule,
  RuleCheck,
  RotationStoredRule,
  RuleBlocks,
  StoredStance,
} from '../types/entity';

// Mock translation function
// Note: This is a simple mock that handles basic string replacement.
// It doesn't support nested properties or complex translation features.
// For more complex scenarios, consider using a proper mocking library.
beforeAll(() => {
  // @ts-ignore - mocking for tests
  global.t = (key: string, params?: Record<string, unknown>) => {
    if (params) {
      return key.replace(/{(\w+)}/g, (_, k) => String(params[k] ?? ''));
    }
    return key;
  };
});

describe('storedRuleUtils', () => {
  describe('isPercentageCondition', () => {
    it('should return true for Health', () => {
      expect(isPercentageCondition('Health')).toBe(true);
    });

    it('should return true for temporary and total health', () => {
      expect(isPercentageCondition('Temporary Health')).toBe(true);
      expect(isPercentageCondition('Total Health')).toBe(true);
    });

    it('should return true for Toxicity', () => {
      expect(isPercentageCondition('Toxicity')).toBe(true);
    });

    it('should return true for Barrier', () => {
      expect(isPercentageCondition('Barrier')).toBe(true);
    });

    it('should return true for Enemy Barrier', () => {
      expect(isPercentageCondition('Enemy Barrier')).toBe(true);
    });

    it('should return true for Weakest Puppet', () => {
      expect(isPercentageCondition('Weakest Puppet')).toBe(true);
    });

    it('should return true for Average Puppet', () => {
      expect(isPercentageCondition('Average Puppet')).toBe(true);
    });

    it('should return true for any "Weakest X" guardian group condition', () => {
      expect(isPercentageCondition('Weakest AnotherGuardianType')).toBe(true);
    });

    it('should return true for any "Average X" guardian group condition', () => {
      expect(isPercentageCondition('Average AnotherGuardianType')).toBe(true);
    });

    it('should return false for Qi Droplets', () => {
      expect(isPercentageCondition('Qi Droplets')).toBe(false);
    });

    it('should return true for the six element boost conditions', () => {
      expect(isPercentageCondition('Weapon Boost')).toBe(true);
      expect(isPercentageCondition('Fist Boost')).toBe(true);
      expect(isPercentageCondition('Blossom Boost')).toBe(true);
      expect(isPercentageCondition('Cloud Boost')).toBe(true);
      expect(isPercentageCondition('Blood Boost')).toBe(true);
      expect(isPercentageCondition('Celestial Boost')).toBe(true);
    });

    it('should return false for custom conditions', () => {
      expect(isPercentageCondition('SomeBuffName')).toBe(false);
    });
  });

  describe('getConditionDisplayName', () => {
    it('should translate standard conditions directly', () => {
      expect(getConditionDisplayName('Health')).toBe('Health');
    });

    it('should display temporary and total health conditions by name', () => {
      expect(getConditionDisplayName('Temporary Health')).toBe('Temporary Health');
      expect(getConditionDisplayName('Total Health')).toBe('Total Health');
    });

    it('should use parameterized translation for Weakest prefix', () => {
      // With our mock t(), "Weakest {group}" with {group: "Puppet"} → "Weakest Puppet"
      expect(getConditionDisplayName('Weakest Puppet')).toBe('Weakest Puppet');
    });

    it('should use parameterized translation for Average prefix', () => {
      expect(getConditionDisplayName('Average Dragon')).toBe('Average Dragon');
    });

    it('should fall back to direct translation for non-guardian conditions', () => {
      expect(getConditionDisplayName('SomeBuff')).toBe('SomeBuff');
    });

    it('should use parameterized translation for the (Any) prefix', () => {
      expect(getConditionDisplayName('(Any) Meteor')).toBe('(Any) Meteor');
    });

    it('should pass element boost conditions through as display names', () => {
      expect(getConditionDisplayName('Weapon Boost')).toBe('Weapon Boost');
      expect(getConditionDisplayName('Fist Boost')).toBe('Fist Boost');
      expect(getConditionDisplayName('Celestial Boost')).toBe('Celestial Boost');
    });
  });

  describe('getRulePreviewText', () => {
    it('should format opener rules', () => {
      const rule: OpenerStoredRule = { kind: 'opener', position: 0 };
      const result = getRulePreviewText(rule);
      expect(result).toContain('Opener');
    });

    it('should format rotation rules', () => {
      const rule: RotationStoredRule = { kind: 'rotation', position: 2 };
      const result = getRulePreviewText(rule);
      expect(result).toContain('Cycle');
      expect(result).toContain('3'); // position + 1
    });

    it('should format conditional rules with single condition', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [{ condition: 'Health', check: '<', value: 50 }],
        operator: 'AND',
      };
      const result = getRulePreviewText(rule);
      expect(result).toContain('Conditional');
      expect(result).toContain('Health');
      expect(result).toContain('50');
    });

    it('should format conditional rotation rules', () => {
      const rule: ConditionalRotationStoredRule = {
        kind: 'conditionalRotation',
        position: 1,
        cycleId: 'cycle-1',
      };
      const result = getRulePreviewText(rule);
      expect(result).toContain('Conditional Cycle');
    });

    it('should append maxCount to conditional rule preview when set', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
        rootOperator: 'AND',
        maxCount: 3,
      };
      const result = getRulePreviewText(rule);
      expect(result).toContain('Conditional');
      expect(result).toContain('3');
      expect(result).toContain('Max per combat');
    });

    it('should return placeholder text for undefined rule', () => {
      const result = getRulePreviewText(undefined);
      expect(result).toBe('Set Rule');
    });
  });
});

describe('conditionFromStoredRule', () => {
  it('Health builds hp/maxhp ratio expression', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Health', check: '<', value: 50 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('hp/maxhp < 0.5');
  });

  it('Toxicity builds toxicity/maxtoxicity ratio expression', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Toxicity', check: '>', value: 25 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('toxicity/maxtoxicity > 0.25');
  });

  it('Barrier builds barrier/maxbarrier ratio expression', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Barrier', check: '==', value: 0 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('barrier/maxbarrier == 0');
  });

  it('Qi Droplets uses absolute value not a ratio', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Qi Droplets', check: '>', value: 3 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('qiDroplets > 3');
  });

  it('Qi Droplets Used compares the combat total with an absolute value', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Qi Droplets Used', check: '<', value: 6 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('qiDropletsUsed < 6');
  });

  it('Formation Part Recovery uses absolute value not a ratio', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Formation Part Recovery', check: '>=', value: 2 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('formationPartRecovery >= 2');
  });

  it('compares mature plant instance counts on either side of a rule', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Plant', check: '>', value: 0, valueBuff: TARGET_PREFIX + 'Plant' }],
    };
    expect(conditionFromStoredRule(rule)).toBe('instances_Plant > target.instances_Plant');
  });

  it('Active Pill Effects compares the number of distinct active pill buffs', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Active Pill Effects', check: '<', value: 3 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('unique_Pill < 3');
  });

  it('Active Pill Effects can also be used as a buff comparison value', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [
        {
          condition: 'Pill Replication',
          check: '<',
          value: 0,
          valueBuff: 'Active Pill Effects',
        },
      ],
    };
    expect(conditionFromStoredRule(rule)).toBe('pillReplication < unique_Pill');
  });

  it('Pill Replication uses absolute value not a ratio', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Pill Replication', check: '>=', value: 2 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('pillReplication >= 2');
  });

  // Issue #10820: Power can be negative; the LHS must preserve negative thresholds.
  it('Power uses absolute value (no ratio, no /100 rescale)', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Power', check: '>', value: 100 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('power > 100');
  });

  it('Power preserves a negative threshold verbatim', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Power', check: '<', value: -50 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('power < -50');
  });

  it('Power is not a percentage condition', () => {
    expect(isPercentageCondition('Power')).toBe(false);
  });

  it('Pill Replication resolves as a right-hand condition variable', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [
        {
          condition: 'Formation Part Recovery',
          check: '>=',
          value: 0,
          valueBuff: 'Pill Replication',
          valueMultiplier: 2,
        },
      ],
    };
    expect(conditionFromStoredRule(rule)).toBe('formationPartRecovery >= 2 * pillReplication');
  });

  it('Enemy Count builds a raw integer comparison (no /100 rescale)', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Enemy Count', check: '==', value: 1 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('enemyCount == 1');
  });

  it('Enemy Count accepts a Round-based right-hand side', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [
        {
          condition: 'Enemy Count',
          check: '>',
          value: 0,
          valueBuff: 'Round',
        },
      ],
    };
    expect(conditionFromStoredRule(rule)).toBe('enemyCount > round');
  });

  it('Weapon Boost >= 500 maps to weaponBoost >= 500 (no /100 rescale)', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Weapon Boost', check: '>=', value: 500 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('weaponBoost >= 500');
  });

  it('each element boost condition maps to its camelCase variable name', () => {
    const expectations: Array<[string, string]> = [
      ['Weapon Boost', 'weaponBoost'],
      ['Fist Boost', 'fistBoost'],
      ['Blossom Boost', 'blossomBoost'],
      ['Cloud Boost', 'cloudBoost'],
      ['Blood Boost', 'bloodBoost'],
      ['Celestial Boost', 'celestialBoost'],
    ];
    for (const [condition, varName] of expectations) {
      expect(
        conditionFromStoredRule({
          kind: 'conditional',
          conditions: [{ condition, check: '>=', value: 100 }],
        }),
      ).toBe(`${varName} >= 100`);
    }
  });

  it('boost condition value is preserved verbatim (boost stats already store percent)', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Fist Boost', check: '<', value: 100 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('fistBoost < 100');
  });

  it('Weakest prefix builds weakest_ variable with ratio value', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Weakest Puppet', check: '<', value: 30 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('weakest_Puppet < 0.3');
  });

  it('Average prefix builds average_ variable with ratio value', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Average Dragon', check: '>', value: 50 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('average_Dragon > 0.5');
  });

  it('multi-word group name has spaces converted to underscores via flag()', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Weakest My Group', check: '<', value: 50 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('weakest_My_Group < 0.5');
  });

  it('Target: prefix builds target.flag expression with absolute value', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: `${TARGET_PREFIX}SomeBuff`, check: '>', value: 2 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('target.SomeBuff > 2');
  });

  it.each(['Prophecy', 'Thread'])('%s conditions count individual target buffs', (buffType) => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: `${TARGET_PREFIX}${buffType}`, check: '<=', value: 2 }],
    };
    expect(conditionFromStoredRule(rule)).toBe(`target.instances_${buffType} <= 2`);
  });

  it.each(['Prophecy', 'Thread'])('%s buff comparisons count individual target buffs', (buffType) => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [
        {
          condition: 'Health',
          check: '<=',
          value: 0,
          valueBuff: `${TARGET_PREFIX}${buffType}`,
        },
      ],
    };
    expect(conditionFromStoredRule(rule)).toBe(`hp/maxhp <= target.instances_${buffType}`);
  });

  it('Flag: prefix strips the prefix and uses the flag name', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Flag: myFlag', check: '==', value: 1 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('myFlag == 1');
  });

  it('Trigger: prefix strips the prefix and uses the trigger name', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Trigger: myTrigger', check: '==', value: 1 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('myTrigger == 1');
  });

  it('(Any) prefix with == checks the per-stack instance counter for at least one match', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: '(Any) Meteor', check: '==', value: 3 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('instances_Meteor_3 >= 1');
  });

  it('instance-count conditions compare the total number of separate buff instances', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: `${INSTANCE_COUNT_PREFIX}Celestial Rod`, check: '>=', value: 9 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('instances_Celestial_Rod >= 9');
    expect(getConditionDisplayName(`${INSTANCE_COUNT_PREFIX}Celestial Rod`)).toBe(
      'Instances of Celestial Rod',
    );
  });

  it('(Any) prefix with != checks that some instance differs from the value', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: '(Any) Meteor', check: '!=', value: 3 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('instances_Meteor > instances_Meteor_3');
  });

  it('(Any) prefix with >= / > uses the max stacks across instances', () => {
    expect(
      conditionFromStoredRule({
        kind: 'conditional',
        conditions: [{ condition: '(Any) Meteor', check: '>=', value: 3 }],
      }),
    ).toBe('max_Meteor >= 3');
    expect(
      conditionFromStoredRule({
        kind: 'conditional',
        conditions: [{ condition: '(Any) Meteor', check: '>', value: 3 }],
      }),
    ).toBe('max_Meteor > 3');
  });

  it('(Any) prefix with <= / < uses min stacks guarded by instance presence', () => {
    expect(
      conditionFromStoredRule({
        kind: 'conditional',
        conditions: [{ condition: '(Any) Meteor', check: '<=', value: 3 }],
      }),
    ).toBe('instances_Meteor >= 1 && min_Meteor <= 3');
    expect(
      conditionFromStoredRule({
        kind: 'conditional',
        conditions: [{ condition: '(Any) Meteor', check: '<', value: 3 }],
      }),
    ).toBe('instances_Meteor >= 1 && min_Meteor < 3');
  });

  it('(Any) prefix flags multi-word buff names for the instance variable keys', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: '(Any) Dancing Kukri', check: '==', value: 2 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('instances_Dancing_Kukri_2 >= 1');
  });

  it('regular buff uses flag() as variable name with absolute value', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'RegularBuff', check: '!=', value: 0 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('RegularBuff != 0');
  });

  it('buff name with spaces has spaces replaced by underscores', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Some Buff', check: '==', value: 1 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('Some_Buff == 1');
  });

  it('AND joins two conditions with && and parentheses', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [
        { condition: 'Health', check: '<', value: 50 },
        { condition: 'Toxicity', check: '>', value: 25 },
      ],
      operator: 'AND',
    };
    expect(conditionFromStoredRule(rule)).toBe('(hp/maxhp < 0.5) && (toxicity/maxtoxicity > 0.25)');
  });

  it('OR joins two conditions with || and parentheses', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [
        { condition: 'Health', check: '<', value: 30 },
        { condition: 'Barrier', check: '==', value: 0 },
      ],
      operator: 'OR',
    };
    expect(conditionFromStoredRule(rule)).toBe('(hp/maxhp < 0.3) || (barrier/maxbarrier == 0)');
  });

  it('single condition in array returns expression without parentheses', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Health', check: '<', value: 50 }],
    };
    expect(conditionFromStoredRule(rule)).not.toContain('(');
  });

  it('legacy condition/check/value fields work as fallback', () => {
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      condition: 'Health',
      check: '<',
      value: 40,
    };
    expect(conditionFromStoredRule(rule)).toBe('hp/maxhp < 0.4');
  });

  it('returns true when no conditions are present', () => {
    const rule: ConditionalStoredRule = { kind: 'conditional' };
    expect(conditionFromStoredRule(rule)).toBe('true');
  });

  it('returns true for empty conditions array', () => {
    const rule: ConditionalStoredRule = { kind: 'conditional', conditions: [] };
    expect(conditionFromStoredRule(rule)).toBe('true');
  });

  // Buff-RHS comparisons: the RHS becomes `<multiplier> * <valueBuff variable>`
  // instead of a literal number. Mirrors the issue's example "is blood corruption
  // more than 5x blood reservoir to refill reservoir".
  describe('buff RHS comparisons', () => {
    it('regular buff LHS compared to N * buff RHS with explicit multiplier', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 5,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > 5 * Blood_Reservoir');
    });

    it('default multiplier is 1, omitting the literal "1 *" prefix', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'Blood Reservoir',
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > Blood_Reservoir');
    });

    it('explicit multiplier of 1 also omits the literal "1 *" prefix', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > Blood_Reservoir');
    });

    it('non-integer multiplier is preserved verbatim', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>=',
            value: 0,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 0.5,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption >= 0.5 * Blood_Reservoir');
    });

    it('buff RHS multi-word buff name has spaces converted to underscores', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'My Buff',
            valueMultiplier: 2,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > 2 * My_Buff');
    });

    it('Health LHS compares to maxhp on the RHS (the alias the LHS uses)', () => {
      // Health LHS is the ratio hp/maxhp, so the matching RHS variable is
      // maxhp (not the LHS alias "Health" which would be undefined).
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Health',
            check: '<',
            value: 50,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('hp/maxhp < Blood_Reservoir');
    });

    it('Temporary Health compares temporary health against max health', () => {
      expect(
        conditionFromStoredRule({
          kind: 'conditional',
          conditions: [{ condition: 'Temporary Health', check: '>', value: 25 }],
        }),
      ).toBe('temphp/maxhp > 0.25');
    });

    it('Total Health combines current and temporary health against max health', () => {
      expect(
        conditionFromStoredRule({
          kind: 'conditional',
          conditions: [{ condition: 'Total Health', check: '>=', value: 100 }],
        }),
      ).toBe('(hp+temphp)/maxhp >= 1');
    });

    it('Temporary Health and Total Health use maxhp for a buff RHS', () => {
      expect(
        conditionFromStoredRule({
          kind: 'conditional',
          conditions: [
            {
              condition: 'Temporary Health',
              check: '<',
              value: 50,
              valueBuff: 'Blood Reservoir',
            },
          ],
        }),
      ).toBe('temphp/maxhp < Blood_Reservoir');
      expect(
        conditionFromStoredRule({
          kind: 'conditional',
          conditions: [
            {
              condition: 'Total Health',
              check: '<',
              value: 50,
              valueBuff: 'Blood Reservoir',
            },
          ],
        }),
      ).toBe('(hp+temphp)/maxhp < Blood_Reservoir');
    });

    it('Enemy Health LHS compares to target.maxhp on the RHS', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Enemy Health',
            check: '<',
            value: 50,
            valueBuff: 'Burning Wounds',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe(
        'target.hp/target.maxhp < Burning_Wounds',
      );
    });

    it('Enemy Barrier LHS compares the enemy barrier ratio against the percentage threshold', () => {
      expect(
        conditionFromStoredRule({
          kind: 'conditional',
          conditions: [{ condition: 'Enemy Barrier', check: '>=', value: 50 }],
        }),
      ).toBe('target.barrier/target.maxbarrier >= 0.5');
    });

    it('Target: prefix on the LHS with a buff RHS', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: `${TARGET_PREFIX}Burning Wounds`,
            check: '>',
            value: 0,
            valueBuff: 'Blood Corruption',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('target.Burning_Wounds > Blood_Corruption');
    });

    it('Target: prefix on the RHS resolves against the opponent', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: `${TARGET_PREFIX}Burning Wounds`,
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > target.Burning_Wounds');
    });

    it('element boost LHS uses its camelCase variable name', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Weapon Boost',
            check: '>=',
            value: 0,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('weaponBoost >= Blood_Reservoir');
    });

    it('element boost as the RHS uses its camelCase variable name', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'Weapon Boost',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > weaponBoost');
    });

    it('Weakest LHS uses ratio on LHS, plain variable on RHS', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Weakest Puppet',
            check: '<',
            value: 30,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('weakest_Puppet < Blood_Reservoir');
    });

    it('Flag: prefix on LHS with buff RHS', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Flag: myFlag',
            check: '==',
            value: 0,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('myFlag == Blood_Reservoir');
    });

    it('Flag: prefix on RHS resolves via flag()', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'Flag: myFlag',
            valueMultiplier: 1,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > myFlag');
    });

    it('buff RHS composes with the AND group operator', () => {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 5,
          },
          { condition: 'Health', check: '<', value: 50 },
        ],
        operator: 'AND',
      };
      expect(conditionFromStoredRule(rule)).toBe(
        '(Blood_Corruption > 5 * Blood_Reservoir) && (hp/maxhp < 0.5)',
      );
    });

    it('omitted valueBuff falls back to the literal value (backward compatibility)', () => {
      // Conditions that lack valueBuff should produce the original literal RHS.
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [{ condition: 'Health', check: '<', value: 50 }],
      };
      expect(conditionFromStoredRule(rule)).toBe('hp/maxhp < 0.5');
    });

    it('zero multiplier is preserved (not silently dropped as a falsy default)', () => {
      // The default-multiplier path is `?? 1`, which intentionally keeps an
      // explicit 0 so `Blood Corruption > 0 * Foo` round-trips. A naive `|| 1`
      // would silently rewrite this to `> Foo`.
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: 'Blood Corruption',
            check: '>',
            value: 0,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 0,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('Blood_Corruption > 0 * Blood_Reservoir');
    });

    it('(Any) prefix LHS keeps its derived-aggregate rewrite and ignores the buff RHS', () => {
      // The (Any) prefix rewrites the comparison into a derived aggregate that
      // does not compose with the buff RHS, so the RHS falls back to the literal
      // value. Authors who want buff-vs-buff on multi-instance buffs should drop
      // the (Any) wrapper.
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [
          {
            condition: '(Any) Meteor',
            check: '>',
            value: 3,
            valueBuff: 'Blood Reservoir',
            valueMultiplier: 5,
          },
        ],
      };
      expect(conditionFromStoredRule(rule)).toBe('max_Meteor > 3');
    });
  });
});

describe('conditionalComparisonToName', () => {
  it('< returns "is less than"', () => {
    expect(conditionalComparisonToName('<')).toBe('is less than');
  });

  it('<= returns "is less than or equal to"', () => {
    expect(conditionalComparisonToName('<=')).toBe('is less than or equal to');
  });

  it('== returns "is equal to"', () => {
    expect(conditionalComparisonToName('==')).toBe('is equal to');
  });

  it('>= returns "is greater than or equal to"', () => {
    expect(conditionalComparisonToName('>=')).toBe('is greater than or equal to');
  });

  it('> returns "is greater than"', () => {
    expect(conditionalComparisonToName('>')).toBe('is greater than');
  });

  it('!= returns "is not equal to"', () => {
    expect(conditionalComparisonToName('!=')).toBe('is not equal to');
  });
});

describe('BOOST_CONDITIONS', () => {
  it('contains the six element boost display names', () => {
    expect(BOOST_CONDITIONS.has('Weapon Boost')).toBe(true);
    expect(BOOST_CONDITIONS.has('Fist Boost')).toBe(true);
    expect(BOOST_CONDITIONS.has('Blossom Boost')).toBe(true);
    expect(BOOST_CONDITIONS.has('Cloud Boost')).toBe(true);
    expect(BOOST_CONDITIONS.has('Blood Boost')).toBe(true);
    expect(BOOST_CONDITIONS.has('Celestial Boost')).toBe(true);
  });

  it('does not contain the non-element droplet/opener/finisher boosts', () => {
    expect(BOOST_CONDITIONS.has('Droplet Boost')).toBe(false);
    expect(BOOST_CONDITIONS.has('Opener Boost')).toBe(false);
    expect(BOOST_CONDITIONS.has('Finisher Boost')).toBe(false);
  });
});

describe('getRuleBlocks', () => {
  it('passes through an existing block structure', () => {
    const source = {
      blocks: [{ conditions: [{ condition: 'Health', check: '<' as const, value: 50 }] }],
      rootOperator: 'OR' as const,
    };
    expect(getRuleBlocks(source)).toEqual(source);
  });

  it('defaults rootOperator to AND when blocks lack one', () => {
    const result = getRuleBlocks({
      blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
    });
    expect(result.rootOperator).toBe('AND');
  });

  it('migrates a legacy AND list to one group per condition (root AND)', () => {
    const result = getRuleBlocks({
      conditions: [
        { condition: 'Health', check: '<', value: 50 },
        { condition: 'Toxicity', check: '>', value: 25 },
      ],
      operator: 'AND',
    });
    expect(result).toEqual({
      rootOperator: 'AND',
      blocks: [
        { conditions: [{ condition: 'Health', check: '<', value: 50 }] },
        { conditions: [{ condition: 'Toxicity', check: '>', value: 25 }] },
      ],
    });
  });

  it('migrates a legacy OR list to a single OR group (root AND)', () => {
    const result = getRuleBlocks({
      conditions: [
        { condition: 'Health', check: '<', value: 30 },
        { condition: 'Barrier', check: '==', value: 0 },
      ],
      operator: 'OR',
    });
    expect(result).toEqual({
      rootOperator: 'AND',
      blocks: [
        {
          conditions: [
            { condition: 'Health', check: '<', value: 30 },
            { condition: 'Barrier', check: '==', value: 0 },
          ],
        },
      ],
    });
  });

  it('migrates a legacy single condition into one group', () => {
    const result = getRuleBlocks({ condition: 'Health', check: '<', value: 40 });
    expect(result).toEqual({
      rootOperator: 'AND',
      blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 40 }] }],
    });
  });

  it('returns empty blocks when nothing is configured', () => {
    expect(getRuleBlocks(undefined)).toEqual({ blocks: [], rootOperator: 'AND' });
    expect(getRuleBlocks({})).toEqual({ blocks: [], rootOperator: 'AND' });
  });

  it('preserves buff-RHS fields through the legacy AND migration', () => {
    const result = getRuleBlocks({
      conditions: [
        {
          condition: 'Blood Corruption',
          check: '>',
          value: 0,
          valueBuff: 'Blood Reservoir',
          valueMultiplier: 5,
        },
      ],
      operator: 'AND',
    });
    expect(result).toEqual({
      rootOperator: 'AND',
      blocks: [
        {
          conditions: [
            {
              condition: 'Blood Corruption',
              check: '>',
              value: 0,
              valueBuff: 'Blood Reservoir',
              valueMultiplier: 5,
            },
          ],
        },
      ],
    });
  });
});

describe('editableRuleBlocks', () => {
  it('guarantees at least one group with one condition', () => {
    const result = editableRuleBlocks(undefined);
    expect(result.blocks.length).toBe(1);
    expect(result.blocks[0].conditions.length).toBe(1);
  });
});

describe('ruleBlocksToExpression', () => {
  const blocks = (b: RuleBlocks): string => ruleBlocksToExpression(b);

  it('returns true for empty blocks', () => {
    expect(blocks({ blocks: [], rootOperator: 'AND' })).toBe('true');
  });

  it('returns a single condition without parentheses', () => {
    expect(
      blocks({
        blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
        rootOperator: 'AND',
      }),
    ).toBe('hp/maxhp < 0.5');
  });

  it('maps Total Weapon Temper to its combat variable', () => {
    expect(
      blocks({
        blocks: [{ conditions: [{ condition: 'Total Weapon Temper', check: '>=', value: 5 }] }],
        rootOperator: 'AND',
      }),
    ).toBe('Total_Weapon_Temper >= 5');
  });

  it('ANDs single-condition groups (default root AND)', () => {
    expect(
      blocks({
        blocks: [
          { conditions: [{ condition: 'Health', check: '<', value: 50 }] },
          { conditions: [{ condition: 'Toxicity', check: '>', value: 25 }] },
        ],
        rootOperator: 'AND',
      }),
    ).toBe('(hp/maxhp < 0.5) && (toxicity/maxtoxicity > 0.25)');
  });

  it('ORs conditions inside a group when root is AND', () => {
    expect(
      blocks({
        blocks: [
          {
            conditions: [
              { condition: 'Health', check: '<', value: 30 },
              { condition: 'Barrier', check: '==', value: 0 },
            ],
          },
        ],
        rootOperator: 'AND',
      }),
    ).toBe('(hp/maxhp < 0.3) || (barrier/maxbarrier == 0)');
  });

  it('nests a multi-condition group inside the root AND', () => {
    expect(
      blocks({
        blocks: [
          {
            conditions: [
              { condition: 'Health', check: '<', value: 50 },
              { condition: 'Toxicity', check: '>', value: 25 },
            ],
          },
          { conditions: [{ condition: 'Barrier', check: '==', value: 0 }] },
        ],
        rootOperator: 'AND',
      }),
    ).toBe('((hp/maxhp < 0.5) || (toxicity/maxtoxicity > 0.25)) && (barrier/maxbarrier == 0)');
  });

  it('swaps operators when root is OR (groups OR, within group AND)', () => {
    expect(
      blocks({
        blocks: [
          {
            conditions: [
              { condition: 'Health', check: '<', value: 50 },
              { condition: 'Toxicity', check: '>', value: 25 },
            ],
          },
          {
            conditions: [
              { condition: 'Barrier', check: '==', value: 0 },
              { condition: 'Qi Droplets', check: '>', value: 3 },
            ],
          },
        ],
        rootOperator: 'OR',
      }),
    ).toBe(
      '((hp/maxhp < 0.5) && (toxicity/maxtoxicity > 0.25)) || ((barrier/maxbarrier == 0) && (qiDroplets > 3))',
    );
  });

  it('supports the <= and >= operators', () => {
    expect(
      blocks({
        blocks: [{ conditions: [{ condition: 'Health', check: '<=', value: 50 }] }],
        rootOperator: 'AND',
      }),
    ).toBe('hp/maxhp <= 0.5');
  });

  it('resolves (This Effect) to the active auto-use item buff name', () => {
    expect(
      ruleBlocksToExpression(
        {
          blocks: [{ conditions: [{ condition: SELF_EFFECT_KEY, check: '<', value: 2 }] }],
          rootOperator: 'AND',
        },
        { selfEffectBuffName: 'Replenishment (V)' },
      ),
    ).toBe('Replenishment__V_ < 2');
  });

  it('emits a never-true expression when (This Effect) is unresolved', () => {
    // No context (e.g. a stance rule that somehow references it) - the
    // condition cannot match, so the expression evaluates as `0` (false).
    expect(
      ruleBlocksToExpression({
        blocks: [{ conditions: [{ condition: SELF_EFFECT_KEY, check: '<', value: 2 }] }],
        rootOperator: 'AND',
      }),
    ).toBe('0');
  });
});

describe('formatRuleBlocksText', () => {
  it('returns an empty string when there are no conditions', () => {
    expect(formatRuleBlocksText({ blocks: [], rootOperator: 'AND' })).toBe('');
  });

  it('uses a display-name override for a direct condition in the summary', () => {
    const text = formatRuleBlocksText(
      {
        blocks: [{ conditions: [{ condition: 'sixfoldResonance', check: '<', value: 50 }] }],
        rootOperator: 'AND',
      },
      { sixfoldResonance: 'Sixfold Resonance' },
    );

    expect(text).toBe('Sixfold Resonance is less than 50');
  });

  it('parenthesises a multi-condition group when there are several groups', () => {
    const text = formatRuleBlocksText({
      blocks: [
        {
          conditions: [
            { condition: 'Health', check: '<', value: 50 },
            { condition: 'Toxicity', check: '>', value: 25 },
          ],
        },
        { conditions: [{ condition: 'Barrier', check: '==', value: 0 }] },
      ],
      rootOperator: 'AND',
    });
    expect(text).toBe(
      '(Health is less than 50% OR Toxicity is greater than 25%) AND Barrier is equal to 0%',
    );
  });

  it('formats an element boost condition with a "%" suffix', () => {
    const text = formatRuleBlocksText({
      blocks: [{ conditions: [{ condition: 'Weapon Boost', check: '>=', value: 500 }] }],
      rootOperator: 'AND',
    });
    expect(text).toBe('Weapon Boost is greater than or equal to 500%');
  });

  it('renders the (This Effect) self-reference verbatim (resolved at runtime)', () => {
    const text = formatRuleBlocksText({
      blocks: [{ conditions: [{ condition: SELF_EFFECT_KEY, check: '<', value: 2 }] }],
      rootOperator: 'AND',
    });
    // The summary doesn't know the concrete buff name (it depends on the
    // active slot's item), so it just states "(This Effect) is less than 2".
    expect(text).toBe('(This Effect) is less than 2');
  });

  it('formats a buff-RHS comparison with the multiplier baked into the sentence', () => {
    const text = formatRuleBlocksText({
      blocks: [
        {
          conditions: [
            {
              condition: 'Blood Corruption',
              check: '>',
              value: 0,
              valueBuff: 'Blood Reservoir',
              valueMultiplier: 5,
            },
          ],
        },
      ],
      rootOperator: 'AND',
    });
    expect(text).toBe('Blood Corruption is greater than 5 * Blood Reservoir');
  });

  it('omits the multiplier when it equals 1', () => {
    const text = formatRuleBlocksText({
      blocks: [
        {
          conditions: [
            {
              condition: 'Blood Corruption',
              check: '>',
              value: 0,
              valueBuff: 'Blood Reservoir',
            },
          ],
        },
      ],
      rootOperator: 'AND',
    });
    expect(text).toBe('Blood Corruption is greater than Blood Reservoir');
  });

  it('keeps the percent suffix on percentage-based LHS conditions', () => {
    const text = formatRuleBlocksText({
      blocks: [
        {
          conditions: [
            {
              condition: 'Health',
              check: '<',
              value: 50,
              valueBuff: 'Blood Reservoir',
              valueMultiplier: 2,
            },
          ],
        },
      ],
      rootOperator: 'AND',
    });
    expect(text).toBe('Health is less than 2 * Blood Reservoir%');
  });
});

describe('reconcileStanceRuleAssignment', () => {
  const stance = (name: string, rule?: StoredStance['stanceRule']): StoredStance => ({
    name,
    techniques: [],
    ...(rule ? { stanceRule: rule } : {}),
  });

  // Helper: build the lookup { index -> new stance } from an update list, so
  // assertions can compare without caring about dispatch order.
  const applyUpdates = (
    stances: StoredStance[],
    updates: { index: number; stance: StoredStance }[],
  ): StoredStance[] => {
    const next = [...stances];
    for (const u of updates) next[u.index] = u.stance;
    return next;
  };

  describe('insertion (the original bump behaviour)', () => {
    it('bumps a conflicting opener plus everything after it down by one', () => {
      // The edited stance already sat at position 3; moving it to position 1
      // should push the other openers down to fill the gap.
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'opener', position: 1 }),
        stance('C', { kind: 'opener', position: 2 }),
        stance('D'), // no rule, never touched
        stance('E', { kind: 'opener', position: 3 }), // current stance
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 1 };

      const updates = reconcileStanceRuleAssignment(stances, 4, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'opener', position: 2 }),
        stance('C', { kind: 'opener', position: 3 }),
        stance('D'),
        stance('E', { kind: 'opener', position: 1 }),
      ]);
    });

    it('shifts every existing opener up when inserting a brand-new opener at 0', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'opener', position: 1 }),
        stance('C'), // current stance, no rule yet
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 0 };

      const updates = reconcileStanceRuleAssignment(stances, 2, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 1 }),
        stance('B', { kind: 'opener', position: 2 }),
        stance('C', { kind: 'opener', position: 0 }),
      ]);
    });

    it('clamps a position past the end of the bucket so no gap is left behind', () => {
      // Only two openers exist; the user picked position 3 ("third slot").
      // We clamp to length 2 so the bucket stays contiguous (0, 1).
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'opener', position: 1 }),
        stance('C'), // current stance
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 3 };

      const updates = reconcileStanceRuleAssignment(stances, 2, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'opener', position: 1 }),
        stance('C', { kind: 'opener', position: 2 }),
      ]);
    });

    it('bumps rotation positions the same way as opener positions', () => {
      const stances = [
        stance('A', { kind: 'rotation', position: 1 }),
        stance('B', { kind: 'rotation', position: 2 }),
        stance('C'), // current stance
      ];
      const newRule: RotationStoredRule = { kind: 'rotation', position: 1 };

      const updates = reconcileStanceRuleAssignment(stances, 2, newRule);

      // Fill-gaps behaviour: A slides from 1 to 0, C takes slot 1, B stays at 2.
      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'rotation', position: 0 }),
        stance('B', { kind: 'rotation', position: 2 }),
        stance('C', { kind: 'rotation', position: 1 }),
      ]);
    });

    it('only touches stances in the same cycle when inserting a conditionalRotation', () => {
      const stances = [
        stance('A', { kind: 'conditionalRotation', position: 1, cycleId: 'cycle-1' }),
        stance('B', { kind: 'conditionalRotation', position: 2, cycleId: 'cycle-1' }),
        stance('C', { kind: 'conditionalRotation', position: 1, cycleId: 'cycle-2' }),
        stance('D'), // current stance
      ];
      const newRule: ConditionalRotationStoredRule = {
        kind: 'conditionalRotation',
        position: 1,
        cycleId: 'cycle-1',
      };

      const updates = reconcileStanceRuleAssignment(stances, 3, newRule);

      // Fill-gaps: A slides from 1 to 0, D takes 1, B stays at 2. Cycle-2
      // (C) is untouched.
      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'conditionalRotation', position: 0, cycleId: 'cycle-1' }),
        stance('B', { kind: 'conditionalRotation', position: 2, cycleId: 'cycle-1' }),
        stance('C', { kind: 'conditionalRotation', position: 1, cycleId: 'cycle-2' }),
        stance('D', { kind: 'conditionalRotation', position: 1, cycleId: 'cycle-1' }),
      ]);
    });

    it('does not bump openers when inserting a rotation (different kind)', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
        stance('B'), // current stance
      ];
      const newRule: RotationStoredRule = { kind: 'rotation', position: 0 };

      const updates = reconcileStanceRuleAssignment(stances, 1, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'rotation', position: 0 }),
      ]);
    });

    it('returns no updates for a non-positional rule (conditional) replacing an unassigned stance', () => {
      const stances = [
        stance('A', { kind: 'conditional', blocks: [], rootOperator: 'AND' }),
        stance('B'), // current stance, has no rule yet
      ];
      const newRule: ConditionalStoredRule = { kind: 'conditional' };

      const updates = reconcileStanceRuleAssignment(stances, 1, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'conditional', blocks: [], rootOperator: 'AND' }),
        stance('B', { kind: 'conditional' }),
      ]);
    });
  });

  describe('moving within the same bucket', () => {
    it('moves the current stance from position 0 to position 2 and fills the gap', () => {
      // Without the gap-fill behaviour this would leave position 0 empty.
      const stances = [
        stance('A', { kind: 'opener', position: 0 }), // current stance
        stance('B', { kind: 'opener', position: 1 }),
        stance('C', { kind: 'opener', position: 2 }),
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 2 };

      const updates = reconcileStanceRuleAssignment(stances, 0, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 2 }),
        stance('B', { kind: 'opener', position: 0 }),
        stance('C', { kind: 'opener', position: 1 }),
      ]);
    });

    it('moves the current stance from position 2 to position 0 and shifts others up', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'opener', position: 1 }),
        stance('C', { kind: 'opener', position: 2 }), // current stance
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 0 };

      const updates = reconcileStanceRuleAssignment(stances, 2, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 1 }),
        stance('B', { kind: 'opener', position: 2 }),
        stance('C', { kind: 'opener', position: 0 }),
      ]);
    });

    it('returns no updates when the current stance keeps the same position', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }), // current stance
        stance('B', { kind: 'opener', position: 1 }),
        stance('C', { kind: 'opener', position: 2 }),
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 0 };

      const updates = reconcileStanceRuleAssignment(stances, 0, newRule);

      expect(updates).toEqual([]);
    });
  });

  describe('removal / dropdown change', () => {
    it('shifts the remaining openers down when the dropdown changes an opener to "No Rule"', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }), // current stance
        stance('B', { kind: 'opener', position: 1 }),
        stance('C', { kind: 'opener', position: 2 }),
      ];

      const updates = reconcileStanceRuleAssignment(stances, 0, undefined);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A'), // cleared
        stance('B', { kind: 'opener', position: 0 }),
        stance('C', { kind: 'opener', position: 1 }),
      ]);
    });

    it('fills the gap left when a rotation is replaced with a conditional rule', () => {
      const stances = [
        stance('A', { kind: 'rotation', position: 0 }),
        stance('B', { kind: 'rotation', position: 1 }), // current stance
        stance('C', { kind: 'rotation', position: 2 }),
      ];
      const newRule: ConditionalStoredRule = { kind: 'conditional' };

      const updates = reconcileStanceRuleAssignment(stances, 1, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'rotation', position: 0 }),
        stance('B', { kind: 'conditional' }),
        stance('C', { kind: 'rotation', position: 1 }),
      ]);
    });

    it('handles removing the only stance in a bucket (no shifts needed)', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }), // current stance
      ];

      const updates = reconcileStanceRuleAssignment(stances, 0, undefined);

      expect(applyUpdates(stances, updates)).toEqual([stance('A')]);
    });
  });

  describe('bucket transitions (kind / cycle change)', () => {
    it('shifts the old bucket down and the new bucket up when switching opener to rotation', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'opener', position: 1 }), // current stance
        stance('C', { kind: 'rotation', position: 0 }),
      ];
      const newRule: RotationStoredRule = { kind: 'rotation', position: 0 };

      const updates = reconcileStanceRuleAssignment(stances, 1, newRule);

      // Old opener bucket loses B and keeps A at 0. New rotation bucket
      // gains B at 0 and shifts C up to 1.
      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'rotation', position: 0 }),
        stance('C', { kind: 'rotation', position: 1 }),
      ]);
    });

    it('vacates the old cycle and fills the new cycle when switching conditionalRotations between cycles', () => {
      const stances = [
        stance('A', { kind: 'conditionalRotation', position: 0, cycleId: 'cycle-1' }),
        stance('B', { kind: 'conditionalRotation', position: 0, cycleId: 'cycle-1' }), // current stance
        stance('C', { kind: 'conditionalRotation', position: 1, cycleId: 'cycle-2' }),
      ];
      const newRule: ConditionalRotationStoredRule = {
        kind: 'conditionalRotation',
        position: 1,
        cycleId: 'cycle-2',
      };

      const updates = reconcileStanceRuleAssignment(stances, 1, newRule);

      // Old cycle-1 keeps A at 0. New cycle-2 gains B at 1 and C slides
      // down to 0.
      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'conditionalRotation', position: 0, cycleId: 'cycle-1' }),
        stance('B', { kind: 'conditionalRotation', position: 1, cycleId: 'cycle-2' }),
        stance('C', { kind: 'conditionalRotation', position: 0, cycleId: 'cycle-2' }),
      ]);
    });
  });

  describe('invariants', () => {
    it('never touches stances outside the affected buckets', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
        stance('B', { kind: 'rotation', position: 0 }), // unrelated bucket
        stance('C', { kind: 'conditional', blocks: [], rootOperator: 'AND' }), // unrelated bucket
        stance('D'), // current stance, no rule
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 0 };

      const updates = reconcileStanceRuleAssignment(stances, 3, newRule);

      expect(applyUpdates(stances, updates)).toEqual([
        stance('A', { kind: 'opener', position: 1 }),
        stance('B', { kind: 'rotation', position: 0 }), // unchanged
        stance('C', { kind: 'conditional', blocks: [], rootOperator: 'AND' }), // unchanged
        stance('D', { kind: 'opener', position: 0 }),
      ]);
    });

    it('returns no updates for an out-of-range currentIndex', () => {
      const stances = [
        stance('A', { kind: 'opener', position: 0 }),
      ];
      const newRule: OpenerStoredRule = { kind: 'opener', position: 1 };

      expect(reconcileStanceRuleAssignment(stances, 5, newRule)).toEqual([]);
    });
  });
});

describe('Enemy Realm condition', () => {
  it('compiles to a target.realm comparison against the literal realm index', () => {
    // Issue #10834: lets a stance gate on enemy realm strength.
    const rule: ConditionalStoredRule = {
      kind: 'conditional',
      conditions: [{ condition: 'Enemy Realm', check: '<', value: 4 }],
    };
    expect(conditionFromStoredRule(rule)).toBe('target.realm < 4');
  });

  it('preserves every comparison operator the LHS supports', () => {
    for (const op of ['<', '<=', '==', '!=', '>=', '>'] as const) {
      expect(
        conditionFromStoredRule({
          kind: 'conditional',
          conditions: [{ condition: 'Enemy Realm', check: op, value: 5 }],
        }),
      ).toBe(`target.realm ${op} 5`);
    }
  });

  it('compares the enemy realm against the acting combatant current realm', () => {
    const operators: RuleCheck[] = ['<', '<=', '==', '!=', '>=', '>'];
    for (const op of operators) {
      const rule: ConditionalStoredRule = {
        kind: 'conditional',
        conditions: [{ condition: 'Enemy Realm', check: op, value: CURRENT_REALM_CONDITION_VALUE }],
      };
      expect(conditionFromStoredRule(rule)).toBe(`target.realm ${op} realm`);
    }
  });

  it('enumOptions returns one option per realm with stable indices', () => {
    const options = enemyRealmConditionOptions();
    expect(options).toHaveLength(11);
    expect(options[0]).toEqual({ value: 0, label: 'Mundane', ordered: true });
    expect(options[9]).toEqual({ value: 9, label: 'Soul Transference', ordered: true });
    expect(options[10]).toEqual({ value: -1, label: 'My Current Realm', ordered: true });
  });

  it('valueLabel resolves the realm name for a stored index', () => {
    expect(enemyRealmConditionValueLabel(0)).toBe('Mundane');
    expect(enemyRealmConditionValueLabel(3)).toBe('Qi Condensation');
    expect(enemyRealmConditionValueLabel(9)).toBe('Soul Transference');
    expect(enemyRealmConditionValueLabel(CURRENT_REALM_CONDITION_VALUE)).toBe('My Current Realm');
  });

  it('valueLabel returns undefined for an out-of-range index', () => {
    expect(enemyRealmConditionValueLabel(-2)).toBeUndefined();
    expect(enemyRealmConditionValueLabel(10)).toBeUndefined();
  });
});
