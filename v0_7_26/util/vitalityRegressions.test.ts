import { describe, expect, it } from 'vitest';
import { yingMeihuaEcho } from '../data/monsters/progenitorEchoes/yingMeihuaEcho';
import { focusBlast } from '../data/techniques/fist/2/focusBlast';
import { createEnemyCombatEntity } from './createEnemyCombatEntity';
import { createPartyMemberEntity } from './createPartyMemberEntity';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { calculatePower } from './calculatePower';
import { getTypeValueFromVariables } from './getTypeValueFromVariables';
import { evaluateScaling, evaluateDefensiveScaling } from './evaluateScaling';
import { calculateActualNumber } from '../components/tooltip/tooltipUtils';
import { getTechniqueSlots } from './getTechniqueSlots';
import { getVitalityMultiplier } from './battleLengthToTTK';

describe('vitality regressions', () => {
  it('keeps the Body Forging health multiplier at least one', () => {
    expect(getVitalityMultiplier('bodyForging', 'Early')).toBeGreaterThanOrEqual(1);
    expect(getVitalityMultiplier('mundane', 'Early')).toBeGreaterThanOrEqual(1);
  });

  it('preserves the progenitor echo attack power at zero affinity', () => {
    const echo = createEnemyCombatEntity(yingMeihuaEcho, {});
    const variables = getVariablesFromEntity(echo);
    const affinityMult = getTypeValueFromVariables(variables, 'Affinity', ['fist']);
    expect(affinityMult).toBe(0);
    const power = calculatePower({
      basePower: echo.stats.power,
      buffPower: 0,
      enhancement: 0,
      affinityMult,
      boostMult: 0,
      masteryMult: 0,
    });
    const attack = focusBlast.effects.find((effect) => effect.kind === 'damage');
    if (!attack || attack.kind !== 'damage') throw new Error('Focus Blast needs its attack');
    const damage = evaluateScaling(
      attack.amount,
      variables.child({ power }),
      getTechniqueSlots(echo.realm),
    );
    expect(power).toBe(Math.floor(echo.stats.power));
    expect(damage).toBe(Math.floor(power * attack.amount.value));
    expect(damage).toBeGreaterThan(1000);
    expect(createPartyMemberEntity(yingMeihuaEcho, 0, {}, 'enemy').stats.fistAffinity).toBe(0);
  });

  it('scales flat item defenses with item effectiveness and respects health-based caps', () => {
    const variables = { vitalityMultiplier: 10, power: 100, maxhp: 10000, itemEffectiveness: 50 };
    expect(
      evaluateDefensiveScaling({ value: 50, stat: undefined, isItem: true }, variables, 1),
    ).toBe(75);
    expect(evaluateDefensiveScaling({ value: 2, stat: 'power', isItem: true }, variables, 1)).toBe(
      3000,
    );
    expect(
      evaluateDefensiveScaling({ value: 0.1, stat: 'maxhp', isItem: true }, variables, 1),
    ).toBe(1500);
    expect(
      evaluateDefensiveScaling(
        { value: 2000, stat: undefined, max: { value: 0.1, stat: 'maxhp' } },
        variables,
        1,
      ),
    ).toBe(1000);
    expect(
      evaluateDefensiveScaling(
        { value: 200, stat: undefined, max: { value: 100, stat: undefined } },
        variables,
        1,
      ),
    ).toBe(100);
    expect(
      evaluateDefensiveScaling(
        { value: 1, stat: undefined, scaling: 'healthHealed' },
        { ...variables, healthHealed: 500 },
        1,
      ),
    ).toBe(500);
  });

  it('does not multiply enemy defenses and displays the authored flat amount in tooltips', () => {
    const echo = createEnemyCombatEntity(yingMeihuaEcho, {});
    const variables = getVariablesFromEntity(echo);
    const amount = { value: 1500, stat: undefined };
    const expected = 1500;
    expect(echo.vitalityMultiplier).toBe(1);
    expect(evaluateDefensiveScaling(amount, variables, getTechniqueSlots(echo.realm))).toBe(
      expected,
    );
    expect(calculateActualNumber(amount, variables.asRecord(), echo, true)).toBe(expected);
  });
});
