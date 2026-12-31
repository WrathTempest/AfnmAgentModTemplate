import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { RecipeHarmonyType } from '../../../types';
import { applyHarmonyAugment, resolveHarmonyUpgrades } from '../../../util/harmonyAugment';
import { threadweaversAttireS } from './threadweaversAttire';

describe("Threadweaver's Attire S harmony influences the secondary effect (#7939)", () => {
  // The Threadweaver's Attire S buff grants Threadwoven S on every celestial
  // rotation; that buff is the item's secondary effect and was previously
  // tagged with neither an upgradeKey nor a harmony mapping. Players choosing
  // any harmony other than Formless Way saw no change to the heal/barrier or
  // Threadwoven S stack grant, even at high quality. The fix tags the
  // buffSelf amount with `threadwovenStacks` and adds a harmony that targets
  // it, mirroring the Meteorfall Mantle and Goldfang Gauntlets patterns.

  type AmountWithKey = { value?: number; upgradeKey?: string };

  const getRotationAmount = (): AmountWithKey | undefined => {
    const buff = threadweaversAttireS.buffs?.[0]?.buff;
    const rotationTrigger = buff?.triggeredBuffEffects?.find(
      (effect) => effect.trigger === 'celestialRotation',
    );
    if (!rotationTrigger) return undefined;
    const buffSelf = rotationTrigger.effects.find((e) => e.kind === 'buffSelf');
    if (!buffSelf) return undefined;
    return buffSelf.amount as AmountWithKey;
  };

  it('a harmony that targets the rotation stacks increases the Threadwoven S grant past its threshold', () => {
    const amount = getRotationAmount();
    const key = amount?.upgradeKey;
    expect(key).toBeDefined();

    const augmentingHarmony = (
      Object.entries(threadweaversAttireS.upgradeHarmonies ?? {}) as Array<
        [RecipeHarmonyType, { upgradeKey: string }]
      >
    ).find(([, upgrade]) => upgrade.upgradeKey === key)?.[0];
    expect(augmentingHarmony).toBeDefined();

    // Use a quality that reaches the harmony's threshold at least once. The
    // threshold value isn't pinned (the fix author picks it) so we read it
    // from the resolved upgrade and pass `quality = threshold` to land
    // exactly on the first step.
    const upgrades = resolveHarmonyUpgrades(threadweaversAttireS, augmentingHarmony!);
    const quality = upgrades[0].threshold;

    const baseValue = amount!.value!;
    const augmented = cloneDeep(threadweaversAttireS);
    augmented.harmonyAugment = { type: augmentingHarmony!, quality };
    applyHarmonyAugment(augmented);

    const augmentedBuff = augmented.buffs?.[0]?.buff;
    const augmentedRotation = augmentedBuff?.triggeredBuffEffects?.find(
      (effect) => effect.trigger === 'celestialRotation',
    );
    const augmentedBuffSelf = augmentedRotation?.effects.find((e) => e.kind === 'buffSelf');
    const augmentedAmount = augmentedBuffSelf?.amount as AmountWithKey;
    expect(augmentedAmount.value).toBeGreaterThan(baseValue);
  });
});
