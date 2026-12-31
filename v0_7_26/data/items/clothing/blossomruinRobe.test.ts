import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { RecipeHarmonyType } from '../../../types';
import { applyHarmonyAugment, resolveHarmonyUpgrades } from '../../../util/harmonyAugment';
import { blossomruinRobeS } from './blossomruinRobe';

// Regression for issue #7850: the Blossomruin Robe S's buff deals damage per
// Razor/Toxic/Radiant Blossom after each technique, and that damage was the
// item's secondary effect. None of the four harmonies on the item targeted it,
// so the buff's damage stayed flat regardless of which harmony the player
// chose. The fix tags each damage `amount.value` with an `upgradeKey` and adds
// a harmony that scales it, mirroring the Blossomfall Robe S pattern.

type DamageAmount = { value?: number; upgradeKey?: string; scaling?: string };

const firstDamageAmount = (): DamageAmount | undefined => {
  const buff = blossomruinRobeS.buffs?.[0]?.buff;
  const damageEffect = buff?.afterTechniqueEffects?.find((e) => e.kind === 'damage');
  if (!damageEffect) return undefined;
  return damageEffect.amount as DamageAmount;
};

describe('Blossomruin Robe S harmony influences the secondary effect (#7850)', () => {
  it('a harmony that targets the damage upgradeKey scales the buff damage past its threshold', () => {
    const amount = firstDamageAmount();
    const key = amount?.upgradeKey;
    expect(key).toBeDefined();

    const augmentingHarmony = (
      Object.entries(blossomruinRobeS.upgradeHarmonies ?? {}) as Array<
        [RecipeHarmonyType, { upgradeKey: string }]
      >
    ).find(([, upgrade]) => upgrade.upgradeKey === key)?.[0];
    expect(augmentingHarmony).toBeDefined();

    // The threshold value isn't pinned (the fix author picks it) so we read it
    // from the resolved upgrade and pass `quality = threshold` to land exactly
    // on the first step.
    const upgrades = resolveHarmonyUpgrades(blossomruinRobeS, augmentingHarmony!);
    const quality = upgrades[0].threshold;

    const baseValue = amount!.value!;
    const augmented = cloneDeep(blossomruinRobeS);
    augmented.harmonyAugment = { type: augmentingHarmony!, quality };
    applyHarmonyAugment(augmented);

    const augmentedAmount = (augmented.buffs?.[0]?.buff?.afterTechniqueEffects?.find(
      (e) => e.kind === 'damage',
    )?.amount ?? {}) as DamageAmount;
    expect(augmentedAmount.value).toBeGreaterThan(baseValue);
  });
});
