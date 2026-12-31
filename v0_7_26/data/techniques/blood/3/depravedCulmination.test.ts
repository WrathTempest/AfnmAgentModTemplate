import { describe, expect, it } from 'vitest';
import { evaluateScaling } from '../../../../util/evaluateScaling';
import { flag } from '../../../../util/flag';
import {
  bloodCorruption,
  bloodReinforcement,
  bloodReservoir,
} from '../blood';
import { depravedCulmination } from './depravedCulmination';

const damageEffect = depravedCulmination.effects.find((e) => e.kind === 'damage');
if (!damageEffect || damageEffect.kind !== 'damage') {
  throw new Error('Expected depravedCulmination to have a damage effect');
}

describe('Depraved Culmination damage multiplier never goes negative (#11613)', () => {
  it('returns 0 when Reinforcement + Reservoir cover the corruption tick', () => {
    const variables = {
      power: 1,
      [flag(bloodCorruption.name)]: 30,
      [flag(bloodReinforcement.name)]: 50,
      [flag(bloodReservoir.name)]: 100,
    };

    expect(evaluateScaling(damageEffect.amount, variables, 1)).toBe(0);
  });

  it('returns 0 when Reinforcement alone already exceeds corruption', () => {
    const variables = {
      power: 1,
      [flag(bloodCorruption.name)]: 5,
      [flag(bloodReinforcement.name)]: 20,
      [flag(bloodReservoir.name)]: 0,
    };

    expect(evaluateScaling(damageEffect.amount, variables, 1)).toBe(0);
  });

  it('scales power by the unclamped stacks when there is damage to spend', () => {
    const variables = {
      power: 100,
      [flag(bloodCorruption.name)]: 30,
      [flag(bloodReinforcement.name)]: 10,
      [flag(bloodReservoir.name)]: 0,
    };

    expect(evaluateScaling(damageEffect.amount, variables, 1)).toBe(2000);
  });
});