import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { dongTiangSashesSMap } from './dongTiangSash';
import type { ClothingItem } from '../../../types/item';

type AmountWithKey = { value?: number; upgradeKey?: string };

const getFragrantBlossomAmount = (item: ClothingItem): AmountWithKey | undefined => {
  const onRoundStart = item.buffs?.[0]?.buff?.onRoundStartEffects ?? [];
  const blossom = onRoundStart.find((e) => {
    if (e.kind !== 'buffSelf') return false;
    return (e.amount as AmountWithKey | undefined)?.upgradeKey === 'blossomStacks';
  });
  return blossom && blossom.kind === 'buffSelf' ? (blossom.amount as AmountWithKey) : undefined;
};

describe('Dong Tiang Sash S alchemical harmony raises Fragrant Blossom stacks (#10618)', () => {
  const baseItem = dongTiangSashesSMap.pillarCreation;

  it('alchemical harmony at quality 5 raises the Fragrant Blossom amount from 10 to 11', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'alchemical', quality: 5 };
    applyHarmonyAugment(augmented);

    const augmentedAmount = getFragrantBlossomAmount(augmented);
    expect(augmentedAmount).toBeDefined();
    expect(augmentedAmount?.value).toBe(11);
  });

  it('alchemical harmony at quality 10 raises the Fragrant Blossom amount from 10 to 12', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'alchemical', quality: 10 };
    applyHarmonyAugment(augmented);

    const augmentedAmount = getFragrantBlossomAmount(augmented);
    expect(augmentedAmount).toBeDefined();
    expect(augmentedAmount?.value).toBe(12);
  });

  it('alchemical harmony at quality 4 keeps the base 10 stacks (threshold not reached)', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'alchemical', quality: 4 };
    applyHarmonyAugment(augmented);

    const augmentedAmount = getFragrantBlossomAmount(augmented);
    expect(augmentedAmount).toBeDefined();
    expect(augmentedAmount?.value).toBe(10);
  });
});
