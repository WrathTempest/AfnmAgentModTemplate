import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { shroudedArcaneWandS } from './shroudedArcaneWand';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';

describe('Shrouded Arcane Wand harmony balance (#7928)', () => {
  it('extra Aura of the Arcane stacks should match the extra toxicity option', () => {
    const stackAugmented = cloneDeep(shroudedArcaneWandS);
    stackAugmented.harmonyAugment = { type: 'alchemical', quality: 13 };
    applyHarmonyAugment(stackAugmented);

    const toxicityAugmented = cloneDeep(shroudedArcaneWandS);
    toxicityAugmented.harmonyAugment = { type: 'eccentricDecree', quality: 13 };
    applyHarmonyAugment(toxicityAugmented);

    const stackAmounts = stackAugmented.techniques
      .filter((technique) => technique.effects.some((effect) => effect.kind === 'buffSelf'))
      .map((technique) => {
        const effect = technique.effects.find((candidate) => candidate.kind === 'buffSelf');
        if (!effect || effect.kind !== 'buffSelf') {
          throw new Error('Expected an Aura of the Arcane buff effect');
        }
        return effect.amount.value;
      });

    const toxicityAmounts = toxicityAugmented.techniques
      .filter((technique) => technique.effects.some((effect) => effect.kind === 'buffSelf'))
      .map((technique) => {
        const effect = technique.effects.find((candidate) => candidate.kind === 'buffSelf');
        if (!effect || effect.kind !== 'buffSelf') {
          throw new Error('Expected an Aura of the Arcane buff effect');
        }
        return effect.buff.stats?.maxtoxicity?.value ?? 0;
      });

    expect(stackAmounts).toEqual([3, 3, 3]);
    expect(toxicityAmounts).toEqual([15, 15, 15]);
  });
});
