import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { impactCondenserTalismanS } from './impactCondenserTalisman';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { TalismanItem } from '../../../types';

const consumedCharge = (item: TalismanItem): number => {
  const effects = item.buffs[0].buff.triggeredBuffEffects?.[0].effects ?? [];
  const consume = effects.find((effect) => effect.kind === 'consumeSelf');
  if (!consume || consume.kind !== 'consumeSelf') {
    throw new Error('no consumeSelf effect');
  }
  return consume.amount?.value ?? 0;
};

describe('Impact Condenser Talisman S forge harmony', () => {
  it('lowers the Impact Charge consumed per cycle instead of raising it', () => {
    const base = cloneDeep(impactCondenserTalismanS);
    applyHarmonyAugment(base);

    const upgraded = cloneDeep(impactCondenserTalismanS);
    upgraded.harmonyAugment = { type: 'forge', quality: 6 };
    applyHarmonyAugment(upgraded);

    expect(consumedCharge(upgraded)).toBeLessThan(consumedCharge(base));
  });
});
