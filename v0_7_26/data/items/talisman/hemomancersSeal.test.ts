import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { hemomancersSealS, hemomancersSealUV } from './hemomancersSeal';

const getBloodReinforcementStacks = (seal: typeof hemomancersSealS): number | undefined =>
  seal.buffs?.[0]?.buff.onRoundStartEffects?.find((effect) => effect.kind === 'buffSelf')?.amount
    .value;

describe("Hemomancer's Seal harmony (#7934)", () => {
  it.each([
    { seal: hemomancersSealS, expectedStacks: 10 },
    { seal: hemomancersSealUV, expectedStacks: 11 },
  ])('adds two Blood Reinforcement stacks per six stars', ({ seal, expectedStacks }) => {
    const augmented = cloneDeep(seal);
    augmented.harmonyAugment = { type: 'alchemical', quality: 12 };

    applyHarmonyAugment(augmented);

    expect(getBloodReinforcementStacks(augmented)).toBe(expectedStacks);
  });
});
