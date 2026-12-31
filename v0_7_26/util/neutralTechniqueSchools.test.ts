import { describe, expect, it } from 'vitest';
import { fatewoven } from '../data/life/forms/tier1/fatewoven';
import { createLifeformCombatEntity } from './createLifeformCombatEntity';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { getTypeValueFromVariables } from './getTypeValueFromVariables';

const lifeform = () =>
  createLifeformCombatEntity(
    fatewoven,
    { eyes: 100, meridians: 100, dantian: 100, muscles: 100, digestion: 100, flesh: 100 },
    'lifeFlourishing',
    'Early',
  );

describe('neutral technique schools', () => {
  it('uses the realm maximum for all three lifeform schools and keeps higher neutral affinity', () => {
    const entity = lifeform();
    entity.stats.noneAffinity = 30;
    const variables = getVariablesFromEntity(entity);
    for (const scope of [variables, variables.asRecord()]) {
      for (const school of ['Illusion', 'Omen', 'Scholar']) {
        expect(getTypeValueFromVariables(scope, 'Affinity', ['none'], school)).toBe(2.91);
      }
      expect(getTypeValueFromVariables(scope, 'Affinity', ['none'], 'Shadow')).toBe(0.3);
      expect(getTypeValueFromVariables(scope, 'Affinity', ['none'])).toBe(0.3);
    }
    expect(
      getTypeValueFromVariables(
        variables.child({ noneAffinity: 300 }),
        'Affinity',
        ['none'],
        'Omen',
      ),
    ).toBe(3);
  });

  it('combines general and matching boosts in combat and tooltip scopes', () => {
    const entity = lifeform();
    entity.stats.noneBoost = 5;
    entity.buffs = [undefined, 'Fate', 'Shadow', 'Fate'].map((noneType, index) => ({
      name: 'Boost ' + index,
      icon: '',
      stacks: index + 1,
      canStack: true,
      noneType,
      stats: { noneBoost: { value: 10, stat: undefined, scaling: 'stacks' } },
    }));
    const variables = getVariablesFromEntity(entity);
    for (const scope of [variables, variables.asRecord()]) {
      expect(getTypeValueFromVariables(scope, 'Boost', ['none'], 'Fate')).toBe(0.75);
      expect(getTypeValueFromVariables(scope, 'Boost', ['none'], 'Shadow')).toBe(0.45);
      expect(getTypeValueFromVariables(scope, 'Boost', ['none'], 'Scholar')).toBe(0.15);
      expect(getTypeValueFromVariables(scope, 'Boost', ['none'])).toBe(0.15);
      expect(getTypeValueFromVariables(scope, 'Boost', ['none', 'blood'], 'Fate')).toBe(0);
    }
  });
});
