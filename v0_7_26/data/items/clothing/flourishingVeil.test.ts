import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { flourishingVeilS } from './flourishingVeil';
import { applyHarmonyAugment, resolveHarmonyUpgrades } from '../../../util/harmonyAugment';

describe('Flourishing Veil S has harmonies that influence its heals (#7846)', () => {
  // The Flourishing Veil S carries two heal-driven buffs (the Veil heals after
  // each technique; the Surge heals once when HP drops below 40%). Prior to
  // this fix, every authored harmony upgraded a stat (Armour, Barrier
  // Effectiveness, or Charisma), leaving both heals untouched. The fix adds
  // harmonies targeting the two heal `value` fields so each heal can be
  // scaled by a harmony choice.

  const findHealValue = (
    buff: { afterTechniqueEffects?: unknown[]; triggeredBuffEffects?: unknown[] } | undefined,
    upgradeKey: string,
  ): number | undefined => {
    if (!buff) return undefined;
    const allEffects: { amount?: { upgradeKey?: string; value?: number } }[] = [];
    if (Array.isArray(buff.afterTechniqueEffects)) {
      allEffects.push(
        ...(buff.afterTechniqueEffects as { amount?: { upgradeKey?: string; value?: number } }[]),
      );
    }
    if (Array.isArray(buff.triggeredBuffEffects)) {
      for (const t of buff.triggeredBuffEffects as {
        effects?: { amount?: { upgradeKey?: string; value?: number } }[];
      }[]) {
        if (Array.isArray(t.effects)) {
          allEffects.push(...t.effects);
        }
      }
    }
    const found = allEffects.find((e) => e.amount?.upgradeKey === upgradeKey);
    return found?.amount?.value;
  };

  it('applying the Veil-heal harmony actually scales the Veil heal value', () => {
    const map = flourishingVeilS.upgradeHarmonies ?? {};
    const veilHarmony = (Object.keys(map) as (keyof typeof map)[]).find((k) =>
      map[k]?.upgradeKey === 'veilHeal',
    );
    expect(veilHarmony).toBeDefined();
    if (!veilHarmony) return;

    const upgrades = resolveHarmonyUpgrades(flourishingVeilS, veilHarmony);
    const upgrade = upgrades[0];

    const augmented = cloneDeep(flourishingVeilS);
    augmented.harmonyAugment = { type: veilHarmony, quality: upgrade.threshold };
    applyHarmonyAugment(augmented);

    const veilBuff = augmented.buffs?.[0]?.buff;
    const newValue = findHealValue(veilBuff, 'veilHeal');
    expect(newValue).toBe(0.12 * upgrade.change);
  });

  it('applying the Surge-heal harmony actually scales the Surge heal value', () => {
    const map = flourishingVeilS.upgradeHarmonies ?? {};
    const surgeHarmony = (Object.keys(map) as (keyof typeof map)[]).find((k) =>
      map[k]?.upgradeKey === 'surgeHeal',
    );
    expect(surgeHarmony).toBeDefined();
    if (!surgeHarmony) return;

    const upgrades = resolveHarmonyUpgrades(flourishingVeilS, surgeHarmony);
    const upgrade = upgrades[0];

    const augmented = cloneDeep(flourishingVeilS);
    augmented.harmonyAugment = { type: surgeHarmony, quality: upgrade.threshold };
    applyHarmonyAugment(augmented);

    const surgeBuff = augmented.buffs?.[1]?.buff;
    const newValue = findHealValue(surgeBuff, 'surgeHeal');
    expect(newValue).toBe(3.5 * upgrade.change);
  });

});
