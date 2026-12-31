import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { arsenalResonanceS } from './arsenalResonance';

describe('Arsenal Resonance S inscription harmony scales the max proportionally (#7808)', () => {
  // The Flowing Resonance S buff has both a `value` (per Metal Shard) and a
  // nested `max.value` (cap on stacks) on the artefactpower stat, both tagged
  // `upgradeKey: 'artefactPower'`. The inscription harmony
  // `harmonyStatStep('artefactPower', ...)` adds a flat +25 per 4★, so at
  // 2 thresholds it inflates the max by only +50 (5267 -> 5317) while
  // inflating the value by +50 (131 -> 181). The player's expected max in the
  // bug report is ~7200-7300, i.e. the same proportional scale as the value
  // (+38%, multiplicative). The fix changes the inscription harmony to
  // `harmonyStatUpgrade` so both fields scale together by the configured
  // percent per threshold.
  const baseItem = arsenalResonanceS;

  type StatWithMax = { value?: number; max?: { value?: number } };

  const getArtefactPowerStat = (item: typeof baseItem): StatWithMax | undefined => {
    const stats = item.buffs?.[0]?.buff?.stats as { artefactpower?: StatWithMax } | undefined;
    return stats?.artefactpower;
  };

  it('inscription harmony raises the max in step with the value at quality 8 (2 thresholds)', () => {
    // 2 thresholds at the default 20% upgrade scales both fields by 1.4.
    // The flat-step bug gave max a barely-perceptible +50 bump (5267 -> 5317),
    // while the value's bump looked proportionally huge (131 -> 181, +38%).
    // The fix should land both at 1.4x their base.
    const previewQuality = 8;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'inscription', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const base = getArtefactPowerStat(baseItem);
    const aug = getArtefactPowerStat(augmented);
    expect(base?.value).toBeDefined();
    expect(base?.max?.value).toBeDefined();
    expect(aug?.value).toBeDefined();
    expect(aug?.max?.value).toBeDefined();

    const baseValue = base!.value!;
    const baseMax = base!.max!.value!;
    const augValue = aug!.value!;
    const augMax = aug!.max!.value!;

    // Both should scale by 1 + 20% + 20% = 1.4x their base. The base value was
    // already Math.floor'd in the data file, so 131 * 1.4 = 183.4 (no
    // re-floor in the upgrade walk).
    expect(augValue).toBeCloseTo(baseValue * 1.4, 1);
    expect(augMax).toBeCloseTo(baseMax * 1.4, 1);
  });

  it('inscription harmony scales the max well past the flat-step bug value of ~5317', () => {
    // The player reported the bug max of 5317 and expected ~7200-7300. With
    // two advertised 20% increases make the max land near 7374,
    // matching the value's proportional scale-up.
    const previewQuality = 8;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'inscription', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const baseMax = getArtefactPowerStat(baseItem)!.max!.value!;
    const augMax = getArtefactPowerStat(augmented)!.max!.value!;

    // Sanity: the buggy +50-flat step on max only bumps the max to 5317. The
    // fix must land the augmented max well past that flat-step result.
    const flatStepMax = baseMax + 50;
    expect(augMax).toBeGreaterThan(flatStepMax + 1000);
  });
});
