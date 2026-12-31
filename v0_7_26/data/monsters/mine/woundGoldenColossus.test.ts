import { describe, expect, test } from 'vitest';
import { woundGoldenColossus } from './woundGoldenColossus';
import { evaluateScaling } from '../../../util/evaluateScaling';
import { flag } from '../../../util/flag';

describe('Shadow-filled Colossus', () => {
  test('Bury in Shadow scales its second hit with the target Shadow Sickness stacks', () => {
    const buryInShadow = woundGoldenColossus.stances
      .flatMap((stance) => stance.techniques)
      .find((technique) => technique.name === 'Bury in Shadow');
    expect(buryInShadow).toBeDefined();
    if (!buryInShadow) return;

    const stackScaledHit = buryInShadow.effects.find(
      (effect) => effect.kind === 'damage' && effect.amount.scaling !== undefined,
    );
    expect(stackScaledHit?.kind).toBe('damage');
    if (!stackScaledHit || stackScaledHit.kind !== 'damage') return;

    expect(stackScaledHit.amount.scaling).toBe(`target.${flag('Shadow Sickness')}`);
    expect(
      evaluateScaling(
        stackScaledHit.amount,
        { power: 100, [`target.${flag('Shadow Sickness')}`]: 4 },
        1,
      ),
    ).toBe(240);
  });
});
