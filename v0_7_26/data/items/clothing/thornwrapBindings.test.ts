import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { ClothingItem } from '../../../types/item';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { thornwrapBindingsS } from './thornwrapBindings';

const getFistTriggerStackGains = (item: ClothingItem): number[] =>
  (item.buffs?.[0]?.buff.triggeredBuffEffects?.[0]?.effects ?? [])
    .filter((effect) => effect.kind === 'buffSelf')
    .map((effect) => effect.amount.value);

describe('Thornwrap Bindings S harmony upgrades (#7836)', () => {
  it('Enhancing Echo increases both Blossom stack gains at quality 18', () => {
    const augmented = cloneDeep(thornwrapBindingsS);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 18 };
    applyHarmonyAugment(augmented);

    expect(getFistTriggerStackGains(thornwrapBindingsS)).toEqual([2, 2]);
    expect(getFistTriggerStackGains(augmented)).toEqual([4, 4]);
  });
});
