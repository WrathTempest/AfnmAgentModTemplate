import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { getCraftingBuffTooltipString } from '../../../util/getCraftingBuffTooltipString';
import { replicationInjectionCauldronS } from './replicationInjectionCauldron';

describe('Replication Injection Cauldron S - Eccentric Decree toxicity reduction (#7913)', () => {
  const getChangeToxicityAmountValue = (
    item: typeof replicationInjectionCauldronS,
  ): number | undefined => {
    const onRefine = item.buffs?.[0]?.buff?.onRefine ?? [];
    const toxicityEffect = onRefine.find((effect) => effect.kind === 'changeToxicity');
    const amount = toxicityEffect?.amount as { value?: number } | undefined;
    return amount?.value;
  };

  const getBuff = (item: typeof replicationInjectionCauldronS) => item.buffs?.[0]?.buff;

  it('applying the harmony at quality 4 reduces the toxicity-gain amount from -15 to -14', () => {
    const augmented = cloneDeep(replicationInjectionCauldronS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 4 };
    applyHarmonyAugment(augmented);

    expect(getChangeToxicityAmountValue(augmented)).toBe(-14);
  });

  it('applying the harmony at quality 8 reduces the toxicity-gain amount from -15 to -13', () => {
    const augmented = cloneDeep(replicationInjectionCauldronS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 8 };
    applyHarmonyAugment(augmented);

    expect(getChangeToxicityAmountValue(augmented)).toBe(-13);
  });

  it('applying the harmony below its threshold leaves the amount untouched', () => {
    const augmented = cloneDeep(replicationInjectionCauldronS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 2 };
    applyHarmonyAugment(augmented);

    expect(getChangeToxicityAmountValue(augmented)).toBe(-15);
  });

  it('a different harmony leaves the toxicity-gain amount untouched', () => {
    const augmented = cloneDeep(replicationInjectionCauldronS);
    augmented.harmonyAugment = { type: 'resonance', quality: 8 };
    applyHarmonyAugment(augmented);

    expect(getChangeToxicityAmountValue(augmented)).toBe(-15);
  });

  it('the rendered buff tooltip reflects the harmony-modified toxicity gain', () => {
    const baseTooltip = getCraftingBuffTooltipString(getBuff(replicationInjectionCauldronS)!);
    expect(baseTooltip).toContain('15');

    const augmented = cloneDeep(replicationInjectionCauldronS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 4 };
    applyHarmonyAugment(augmented);

    const augmentedTooltip = getCraftingBuffTooltipString(getBuff(augmented)!);
    expect(augmentedTooltip).toContain('14');
    expect(augmentedTooltip).not.toContain('15');
  });
});
