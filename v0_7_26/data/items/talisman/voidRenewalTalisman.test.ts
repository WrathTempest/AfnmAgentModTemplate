import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { voidRenewalTalismanS, voidRenewalTalismanUVI } from './voidRenewalTalisman';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';

describe('Void Renewal Talisman S Eccentric Decree harmony', () => {
  it('reduces the toxicity cost instead of increasing Pill stacks', () => {
    const augmented = cloneDeep(voidRenewalTalismanS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 4 };
    applyHarmonyAugment(augmented);

    const effects = augmented.buffs[0].buff.onRoundStartEffects;
    const pillStacks = effects?.find((effect) => effect.kind === 'modifyBuffGroup');
    const toxicityCost = effects?.find((effect) => effect.kind === 'cleanseToxicity');

    expect(pillStacks?.amount.value).toBe(1);
    expect(toxicityCost?.amount.value).toBe(-14);
  });

  it('applies the toxicity discount to the U(VI) tier', () => {
    const augmented = cloneDeep(voidRenewalTalismanUVI);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 4 };
    applyHarmonyAugment(augmented);

    const toxicityCost = augmented.buffs[0].buff.onRoundStartEffects?.find(
      (effect) => effect.kind === 'cleanseToxicity',
    );

    expect(toxicityCost?.amount.value).toBe(-9);
  });
});
