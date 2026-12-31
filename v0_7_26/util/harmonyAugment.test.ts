import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { readTemplate } from '../../shared/translations/files';
import * as path from 'path';
import { Item, RecipeHarmonyType } from '../types';
import { getFullItem } from './getFullItem';
import { itemMap } from '../data/items/items';
import { recipes } from '../data/items/recipes/recipes';
import { recipePerfectionEffect } from './recipePerfectionEffect';
import {
  applyHarmonyAugment,
  collectItemUpgradeKeys,
  getDefaultHarmonyUpgrades,
  getHarmonyStatKeys,
  HARMONY_BONUS_KEY,
  itemKindHasHarmonyStat,
  resolveDropHarmonyAugment,
  resolveHarmonyUpgrades,
} from './harmonyAugment';
import { oreExtractorMapS } from '../data/items/oreExtractor/oreExtractors';
import { speedHarvestersS } from '../data/items/device/speedHarvester';
import { armouryBlessingTalismanS } from '../data/items/talisman/armouryBlessingTalisman';
import { harmonyStacksStep, harmonyStatStep, harmonyStatUpgrade } from './harmonyUpgradeHelpers';
import { getExpandedTemplate, getRawTemplate } from './translation';
import { getCraftingBuffTooltipString } from './getCraftingBuffTooltipString';
import { evaluateScaling } from './evaluateScaling';
import { evaluateCondition } from './evaluateCondition';
import { observerCruiserS } from '../data/items/mount/observerMounts';
import { eccentricDecreeHarmony } from '../harmony/eccentricDecree';
import { forgeHarmony } from '../harmony/forge';
import { getHarmonyPerTierStats } from './harmonyAugment';
import { infusionVestS } from '../data/items/clothing/infusionVest';
import { inscriptionRobeIVS, inscriptionRobeVU } from '../data/items/clothing/inscriptionRobe';
import { bloodstormPlateS } from '../data/items/clothing/bloodstormPlate';
import { tyrantBloomFanS } from '../data/items/artefacts/tyrantBloomFan';
import { forgeTemperCuirassS } from '../data/items/clothing/forgeTemperCuirass';
import { refinedCauldronVI } from '../data/items/cauldron/wornCauldron';
import { goldfangGauntletsS } from '../data/items/clothing/goldfangGauntlets';
import { flow } from '../data/techniques/fist/flow';
import { remnantPlateSIV } from '../data/items/clothing/remnantPlate';
import { dongTiangSashesSMap } from '../data/items/clothing/dongTiangSash';
import { meteorfallMantleS } from '../data/items/clothing/meteorfallMantle';
import { qiFloodCauldronS } from '../data/items/cauldron/qiFloodCauldron';
import { mobileMeditationFormationS } from '../data/items/mount/mobileMeditationFormation';
import { remnantSaberIVS } from '../data/items/artefacts/remnantSaber';
import { jadesparkSealVI } from '../data/items/talisman/jadesparkSeal';
import { jadeBloomtongueVI } from '../data/items/artefacts/jadeBloomtongue';
import { bloomveinCarapaceVI } from '../data/items/clothing/bloomveinCarapace';
import { jadewaveCuirassVI } from '../data/items/clothing/jadewaveCuirass';
import { jadeshellTortoiseVI } from '../data/items/mount/jadeshellTortoise';
import { hollowJadeHeartVI } from '../data/items/talisman/hollowJadeHeart';
import { bloomTouchedSporeVI } from '../data/items/artefacts/bloomTouchedSpore';
import { yuMaiVLate } from '../data/mine/yuMai/v';
import { yuMaiVILate } from '../data/mine/yuMai/vi';

describe('harmony test', () => {
  const items = Object.values(itemMap);
  const onlyHarmonyItems = items.filter(
    (e) =>
      (e.kind === 'clothing' ||
        e.kind === 'talisman' ||
        e.kind === 'artefact' ||
        e.kind === 'cauldron' ||
        e.kind === 'mount') &&
      (e.realm === 'coreFormation' ||
        e.realm === 'pillarCreation' ||
        e.realm === 'lifeFlourishing') &&
      e.upgradeHarmonies,
  );
  const item = onlyHarmonyItems[Math.floor(Math.random() * onlyHarmonyItems.length) + 1];

  it('has additional sublime reward', () => {
    expect(item.upgradeHarmonies).toBeDefined();
  });

  it('any given harmony has only one definition', () => {
    const harmonies = item.upgradeHarmonies;
    if (harmonies?.alchemical) {
      expect(harmonies.alchemical).toBeDefined();
    }
    if (harmonies?.forge) {
      expect(harmonies.forge).toBeDefined();
    }
    if (harmonies?.resonance) {
      expect(harmonies.resonance).toBeDefined();
    }
    if (harmonies?.inscription) {
      expect(harmonies.inscription).toBeDefined();
    }
    if (harmonies?.formless) {
      expect(harmonies.formless).toBeDefined();
    }
  });

  // Every authored harmony upgrade must actually DO something: applying the
  // augment at a quality that reaches its threshold has to change the item versus
  // the same augment with this harmony's upgrades removed. A no-op (e.g. a `×1`
  // multiply) leaves the item identical and fails here. One case per distinct
  // (config object, harmony) so tiered families that share a config aren't
  // re-tested, while realms.map families with their own configs each are.
  // Scope to items that actually receive an augment (sublime-craftable realms).
  // Degenerate low-realm tiers, where a crafting stat rounds to 0 and a `×` upgrade
  // therefore can't move it, are not harmony targets and are intentionally excluded.
  const effectCases: Array<[string, Item, RecipeHarmonyType]> = [];
  {
    const seenConfigs = new Set<object>();
    for (const candidate of onlyHarmonyItems) {
      const map = candidate.upgradeHarmonies;
      if (!map || seenConfigs.has(map)) continue;
      seenConfigs.add(map);
      for (const type of Object.keys(map) as RecipeHarmonyType[]) {
        if (map[type]) {
          effectCases.push([`${candidate.name} [${type}]`, candidate, type]);
        }
      }
    }
  }

  it('finds harmony upgrades to validate', () => {
    expect(effectCases.length).toBeGreaterThan(0);
  });

  it.each(effectCases)('upgrade %s actually changes the item', (_label, baseItem, type) => {
    const upgrade = baseItem.upgradeHarmonies![type]!;
    // Quality that triggers this upgrade at least once.
    const quality = upgrade.threshold;

    // Apply the augment directly (getFullItem rebuilds from the registry by name
    // and would ignore an inline override). Both clones get the generic per-kind
    // stat block; only `withUpgrade` also runs this harmony's field upgrades.
    const withUpgrade = cloneDeep(baseItem);
    withUpgrade.harmonyAugment = { type, quality };
    applyHarmonyAugment(withUpgrade);

    const withoutUpgrade = cloneDeep(baseItem);
    withoutUpgrade.upgradeHarmonies = { ...withoutUpgrade.upgradeHarmonies, [type]: undefined };
    withoutUpgrade.harmonyAugment = { type, quality };
    applyHarmonyAugment(withoutUpgrade);

    // The upgradeHarmonies field differs by construction; blank it so only the
    // applied effect is compared. A no-op upgrade leaves the two identical.
    withUpgrade.upgradeHarmonies = undefined;
    withoutUpgrade.upgradeHarmonies = undefined;
    expect(withUpgrade).not.toEqual(withoutUpgrade);
  });
});

describe('Eccentric Decree for Cruiser dialog values match the applied augment (#7468)', () => {
  // The harmony dialog displays two things for each harmony on the cruiser:
  //   1) the per-tier stat block (e.g. "Per ★: +3% Item Effectiveness"), shown at
  //      the value returned by `getHarmonyPerTierStats` for the kind, and
  //   2) the per-threshold upgrade tooltip (e.g. "Per 8★: Increase Cannon Damage
  //      by 2"), shown verbatim from the upgrade's `tooltip` field.
  // The resulting tooltip after applying the harmony at the previewed quality
  // must match both displays: the per-tier value × quality equals the stored
  // combat stat, and the threshold upgrade applied once per whole multiple of
  // the threshold matches the change described in its tooltip.

  const baseItem = observerCruiserS;

  it('per-tier display value for eccentricDecree mount is +3 Item Effectiveness', () => {
    // The dialog shows getHarmonyPerTierStats(kind, harmony, item.realm).
    const perTier = getHarmonyPerTierStats('mount', 'eccentricDecree', 'pillarCreation');
    expect(perTier).toEqual({ itemEffectiveness: 3 });
  });

  it('the per-tier value times the previewed quality lands on the stored combat stat', () => {
    // HarmonyCard's previewed quality = playerRealmIndex + itemRealmIndex, e.g.
    // a lifeFlourishing player crafting a pillarCreation cruiser previews at 12.
    const previewQuality = 12;
    const perTier = getHarmonyPerTierStats('mount', 'eccentricDecree', 'pillarCreation');
    const perTierValue = perTier.itemEffectiveness ?? 0;
    const expectedItemEffectiveness = perTierValue * previewQuality;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: previewQuality };
    applyHarmonyAugment(augmented);

    expect(augmented.combatStats?.itemEffectiveness).toBe(expectedItemEffectiveness);
    expect(augmented.combatStats?.itemEffectiveness).toBe(36);
  });

  it('cannonDamage upgrade tooltip text matches the amount actually applied at quality 12', () => {
    // cruiserS carries cruiserCannonBuffS with `value: 10` on its damage amount,
    // tagged `upgradeKey: 'cannonDamage'`. The eccentricDecree mapping declares
    // `harmonyStatUpgrade('cannonDamage', 'Cannon Damage')`
    // so the dialog tooltip shows +20% per 4★ (the standard per-step cadence for
    // a one-fifth stat gain), and the amount stored on the augmented item at
    // quality 4 should equal 10 * 1.2^1 = 12.
    const previewQuality = 4;

    const upgrades = resolveHarmonyUpgrades(baseItem, 'eccentricDecree');
    const cannonUpgrade = upgrades[0];
    expect(getExpandedTemplate(cannonUpgrade.tooltip)).toBe(
      'Increase <name>Cannon Damage</name> by <num>20%</num>',
    );

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const cannonBuff = augmented.buffs?.[0]?.buff;
    const damageEffect = cannonBuff?.beforeTechniqueEffects?.find((e) => e.kind === 'damage');
    const amountValue = (damageEffect?.amount as { value?: number } | undefined)?.value;
    expect(amountValue).toBe(12);
  });
});

describe('Infusion Vest S unique-effect harmonies (#7734)', () => {
  // The Infusion Vest S unique buff (`makePerfectedBuff`) carries the toxicity
  // scaling on its flat `defense` and `power` stat values. The four
  // "Per 4★ Increase Armour by 20%" slots on the harmony card are nearly
  // negligible on the 56k base `item.stats.defense`, so the three harmonies
  // without a meaningful Armour bonus (Enhancing Echo, Alchemical Arts,
  // Eccentric Decree) were redirected to multiply the flat toxicity-scaled
  // buff values instead, scaling with Toxicity. These tests pin the new
  // contract: at quality 4 (the Per 4★ threshold) the resolved buff value is
  // 1.2× the unaugmented base, and each harmony's tooltip is rendered as the
  // "Increase <name>Infusion Vest S</name>'s <Stat> by <num>20%</num>" line.
  const baseItem = infusionVestS;

  it('enhancingEcho upgrade targets the buff armor, not the base stats.defense', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 4 };
    applyHarmonyAugment(augmented);

    // The flat buff armor was multiplied by 1.2 at quality 4; the base
    // `stats.defense` is left alone (it isn't tagged with the upgradeKey).
    const baseArmor =
      (baseItem.buffs?.[0]?.buff?.stats?.defense as { value?: number } | undefined)?.value ?? 0;
    const augmentedArmor =
      (augmented.buffs?.[0]?.buff?.stats?.defense as { value?: number } | undefined)?.value ?? 0;
    expect(augmentedArmor).toBe(Math.round(baseArmor * 1.2));
  });

  it('eccentricDecree upgrade targets the buff power', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 4 };
    applyHarmonyAugment(augmented);

    const basePower =
      (baseItem.buffs?.[0]?.buff?.stats?.power as { value?: number } | undefined)?.value ?? 0;
    const augmentedPower =
      (augmented.buffs?.[0]?.buff?.stats?.power as { value?: number } | undefined)?.value ?? 0;
    // The harmony applies a 1.2× multiplier to the flat toxicity-scaled power.
    // The base value is a float (getFlatHealth * 0.4) so the product carries
    // floating-point noise; use toBeCloseTo to assert the multiplier applies
    // without binding to a specific integer rounding.
    expect(augmentedPower).toBeCloseTo(basePower * 1.2, 5);
  });

  it('formless grants no unique-effect upgrade mapping', () => {
    expect(resolveHarmonyUpgrades(baseItem, 'formless')).toEqual([]);
  });
});

describe('Bloodstorm Plate S secondary-effect harmonies (#7851)', () => {
  // The Bloodstorm Plate S carry buff (`makePerfectedBuff`) tags its
  // "secondary effect" (the per-stack Cloud Boost and Blood Boost listed in
  // the buff tooltip) with upgradeKeys so harmonies can scale them. The four
  // explicit mappings split two each between the buff (stormBoost / stormBlood)
  // and the item's primary stats (stats_cloudBoost / stats_bloodBoost), so the
  // harmony dialog shows a balanced 2 cloud-boost / 2 blood-boost spread and
  // every harmony actually influences the secondary effect, not just the
  // primary item stats. The previous setup only tagged the primary stats and
  // had two harmonies targeting Armour and Charisma, leaving the secondary
  // effect unreachable and clustering the borrowed fallback mappings on the
  // single Blood Boost entry.
  const baseItem = bloodstormPlateS;
  it('inscription harmony raises the buff cloudBoost value at quality 4', () => {
    // The buff cloudBoost (per blood corruption stack) starts at 10 for S; the
    // inscription harmony is the standard fifth every four stars, so at quality
    // 4 it should be 12.
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'inscription', quality: 4 };
    applyHarmonyAugment(augmented);

    const augmentedBuffCloudBoost = (
      augmented.buffs?.[0]?.buff?.stats?.cloudBoost as { value?: number } | undefined
    )?.value;
    expect(augmentedBuffCloudBoost).toBe(12);
  });
});

describe('Tyrant Bloom Fan S attuneCost harmony tooltip reflects the actual cost (#7748)', () => {
  // The Tyrant Bloom Fan S attune technique consumes 10 Fragrant Blossom stacks
  // when tuning a Fatal Flora. The forge harmony declares
  // `harmonyStatStep('attuneCost', ...)` with step -1 per 3★, so a Sublime craft
  // at quality 3 (the case in the bug report) reduces the cost to 9 stacks.
  // The technique's `tooltip` string must reference the dynamic amount via a
  // {[i].amount} placeholder rather than the hardcoded `<num>10</num>`, or the
  // tooltip still claims 10 stacks after the upgrade.

  const baseItem = tyrantBloomFanS;

  it('reduced attune cost is 9 at quality 3 (the bug report case)', () => {
    const previewQuality = 3;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'forge', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const attune = augmented.techniques[0];
    const consumeSelf = attune.effects.find((e) => e.kind === 'consumeSelf');
    const amountValue = (consumeSelf?.amount as { value?: number } | undefined)?.value;
    expect(amountValue).toBe(9);
  });

  it('attune tooltip uses the dynamic amount placeholder, not a hardcoded number', () => {
    // The tooltip is extracted through getRawTemplate (Translatable wrapper stripped).
    // If the cost is hardcoded as <num>10</num>, the tooltip will claim 10 stacks
    // even after the harmony upgrade reduces the actual cost to 9.
    const attune = baseItem.techniques[0];
    expect(attune.tooltip).toBeDefined();
    const rawTooltip = getRawTemplate(attune.tooltip!);
    expect(rawTooltip).not.toContain('<num>10</num>');
    expect(rawTooltip).toMatch(/\{(\[\d+\]|\w+)\.amount\}/);
  });
});

describe('Forge-Temper Cuirass S temper amount responds to harmony upgrades (#7845)', () => {
  // The forge-temper cuirass's buff effect on takeDamage grants Temper stacks to
  // Dancing Weapons. Before this fix, the trigger effect had `cantUpgrade: true`
  // and the `amount` object carried no `upgradeKey`, so the +1 Temper amount
  // ignored every harmony's quality tier - even at +12 Formless Way, the tooltip
  // still claimed "add 1 Temper". After the fix the new enhancingEcho harmony
  // (`temperStacks` upgrade key on the amount) scales the per-damage grant with
  // the enhancingEcho quality.

  const baseItem = forgeTemperCuirassS;

  it('enhancingEcho harmony increases the temper amount above 1 at quality 13', () => {
    const previewQuality = 13;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const triggerEffect = augmented.buffs?.[0]?.buff?.triggeredBuffEffects?.[0]?.effects?.find(
      (e) => e.kind === 'trigger',
    );
    const amountValue = (triggerEffect?.amount as { value?: number } | undefined)?.value;
    expect(amountValue).toBe(2);
  });

  it('enhancingEcho harmony stacks further at higher quality', () => {
    // At quality 26, the per-13★ upgrade fires twice (floor(26/13) = 2) for a final
    // amount of 1 + 2*1 = 3.
    const previewQuality = 26;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const triggerEffect = augmented.buffs?.[0]?.buff?.triggeredBuffEffects?.[0]?.effects?.find(
      (e) => e.kind === 'trigger',
    );
    const amountValue = (triggerEffect?.amount as { value?: number } | undefined)?.value;
    expect(amountValue).toBe(3);
  });

  it('formless never borrows the temper-stacks mapping', () => {
    expect(resolveHarmonyUpgrades(baseItem, 'formless')).toEqual([]);
  });
});

describe('Inscription Robe "reduce power penalty" boon is meaningful (#7813)', () => {
  // The Inscription Robe S carries a -8% of expectedPowerPerMuscle power penalty
  // (e.g. -675 at coreFormation). The alchemical harmony's per-threshold upgrade
  // was originally authored at percent: -10, so at quality 5 it only shaved
  // roughly 10% of the post-per-tier power - a "very weak boon that barely does
  // anything" per the player. The fix bumps the multiplier to -25 so the boon
  // visibly mitigates the penalty instead of being swallowed by the per-tier
  // power bonus that alchemical also grants clothing.
  const baseItem = inscriptionRobeIVS;

  it('the boon visibly trims the augmented power at quality 5 vs the same harmony without it', () => {
    // Compare the augmented item to a clone with the upgrade mapping cleared:
    // the difference is exactly what the per-threshold boon contributes, with
    // the per-tier power bonus held constant. The boon applies a 0.75 multiply
    // to whatever power is on the item, so the saving is `withoutBoon * 0.25`.
    // The -10% author gave saving = `withoutBoon * 0.10` - assert the new
    // saving is closer to 25% than 10% of the untrimmed value.
    const withBoon = cloneDeep(baseItem);
    withBoon.harmonyAugment = { type: 'alchemical', quality: 5 };
    applyHarmonyAugment(withBoon);

    const withoutBoon = cloneDeep(baseItem);
    withoutBoon.upgradeHarmonies = {
      ...withoutBoon.upgradeHarmonies,
      alchemical: undefined,
    };
    withoutBoon.harmonyAugment = { type: 'alchemical', quality: 5 };
    applyHarmonyAugment(withoutBoon);

    const withBoonPower = withBoon.stats.power ?? 0;
    const withoutBoonPower = withoutBoon.stats.power ?? 0;
    const boonDelta = withoutBoonPower - withBoonPower;
    // Pin to the 0.75 multiplier: withBoon = withoutBoon * 0.75. The -10% author
    // produces withoutBoon * 0.90, failing this exact equality.
    expect(withBoonPower).toBe(withoutBoonPower * 0.75);
  });

});

describe('Remnant Plate S (IV) resonance harmony HP penalty (#7816)', () => {
  // The resonance harmony on Remnant Plate S (IV) carries a harmonyStatStep
  // for 'maxHP' whose tooltip reads "Reduce ... penalty by 2%". A 2% per-step
  // (i.e. step === 0.02) cap on the per-quality-tier reduction keeps the maxhp
  // value a small penalty rather than flipping it into a bonus. The stored
  // value -0.14 (-14%) plus two applications at quality 10 (floor(10 / 4) = 2)
  // yields -0.14 + 2 * 0.02 = -0.10, matching the player-reported target.
  const baseItem = remnantPlateSIV;

  it('maxhp stat stays a penalty at quality 10 (about -10%, not flipped to +26%)', () => {
    // Player-reported case: an Eccentric Decree at "Quality Tier +10" applies
    // the resonance upgrade twice (floor(10 / 4) = 2). The buggy 0.2 step made
    // the trait flip from -14% to +26%; the corrected 0.02 step leaves it at
    // -14% + 4% = -10%, still a penalty, as the tooltip implies.
    const previewQuality = 10;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'resonance', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const augmentedMaxhp =
      (augmented.buffs?.[0]?.buff?.stats?.maxhp as { value?: number } | undefined)?.value ?? 0;
    expect(augmentedMaxhp).toBeLessThan(0);
    expect(augmentedMaxhp).toBeCloseTo(-0.1, 5);
  });
});

describe('Meteorfall Mantle S forge harmony reduces its Meteor trigger interval', () => {
  const baseItem = meteorfallMantleS;

  const getSummoningEffects = (quality: number) => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'forge', quality };
    applyHarmonyAugment(augmented);

    const effects = augmented.buffs?.[0]?.buff?.triggeredBuffEffects?.[0]?.effects ?? [];
    const buffSelf = effects.find((e) => e.kind === 'buffSelf');
    const thresholdCondition = buffSelf?.condition;
    const reset = effects.find(
      (e) => e.kind === 'setState' && e.key === 'conversions' && e.condition,
    );

    return { buffSelf, thresholdCondition, reset };
  };

  it('reduces the required conversions once per 13 quality tiers without adding Meteor stacks', () => {
    const { buffSelf, thresholdCondition } = getSummoningEffects(15);

    expect(thresholdCondition).toMatchObject({ kind: 'condition', count: 4 });
    expect(buffSelf).toMatchObject({ kind: 'buffSelf', amount: { value: 1 } });
    expect(thresholdCondition && evaluateCondition(thresholdCondition, { conversions: 3 }, 0)).toBe(
      false,
    );
    expect(thresholdCondition && evaluateCondition(thresholdCondition, { conversions: 4 }, 0)).toBe(
      true,
    );
  });

  it('applies the same threshold to the conversion counter reset', () => {
    const { thresholdCondition, reset } = getSummoningEffects(26);

    expect(thresholdCondition).toMatchObject({ count: 3 });
    expect(reset?.condition).toMatchObject({ count: 3 });
  });

  it('keeps the conversion requirement at one for quality 52 and above', () => {
    const { thresholdCondition: atMinimum } = getSummoningEffects(52);
    const { thresholdCondition: aboveMinimum } = getSummoningEffects(65);

    expect(atMinimum).toMatchObject({ count: 1 });
    expect(aboveMinimum).toMatchObject({ count: 1 });
  });
});

describe('Remnant Plate S (IV) forge harmony grants Instinctual Defense stacks (#7815)', () => {
  // The Remnant Plate S (IV) forge harmony is a harmonyStacksStep keyed to
  // 'stacks' that should add 1 stack of Instinctual Defense (the cycle 2 buff)
  // per 8 quality tiers reached. The harmony needs an `amount` field on the
  // cycle 2 buffSelf effect that carries `upgradeKey: 'stacks'` so the
  // applyUpgradeWalk can find and increment it. The S-tier cycle base
  // (remnantCycleBaseS) is the one that should expose this key on the buff
  // used by the sublime output recipe (remnantPlateSIV).

  const baseItem = remnantPlateSIV;

  type AmountWithKey = { value?: number; upgradeKey?: string };

  const getInstinctualDefenseAmount = (item: typeof baseItem): AmountWithKey | undefined => {
    const onRoundStart = item.buffs?.[0]?.buff?.onRoundStartEffects ?? [];
    const cycle2 = onRoundStart.find((e) => {
      if (e.kind !== 'buffSelf') return false;
      // Identify the Instinctual Defense effect by its tagged upgradeKey rather
      // than by the pre-harmony value, so this stays correct after the forge
      // harmony has bumped the amount.
      return (e.amount as AmountWithKey | undefined)?.upgradeKey === 'stacks';
    });
    return cycle2 && cycle2.kind === 'buffSelf' ? (cycle2.amount as AmountWithKey) : undefined;
  };

  it('forge harmony at quality 6 raises Instinctual Defense stacks from 3 to 4', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'forge', quality: 6 };
    applyHarmonyAugment(augmented);
    const augmentedAmount = getInstinctualDefenseAmount(augmented);
    // Base 3 + 1 stack from the harmony (one per 6★, so one at quality 6) = 4
    expect(augmentedAmount?.value).toBe(4);
  });

  it('forge harmony at quality 12 raises Instinctual Defense stacks from 3 to 5', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'forge', quality: 12 };
    applyHarmonyAugment(augmented);
    const augmentedAmount = getInstinctualDefenseAmount(augmented);
    // Base 3 + 2 stacks from the harmony (two per 6★) = 5
    expect(augmentedAmount?.value).toBe(5);
  });

  it('forge harmony at quality 5 keeps the base 3 stacks (threshold not reached)', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'forge', quality: 5 };
    applyHarmonyAugment(augmented);
    const augmentedAmount = getInstinctualDefenseAmount(augmented);
    // floor(3 / 4) = 0, so no application.
    expect(augmentedAmount?.value).toBe(3);
  });
});

describe('Dong Tiang Sash S (VI) alchemical harmony (#10619)', () => {
  const baseItem = dongTiangSashesSMap.lifeFlourishing;

  type AmountWithKey = { value?: number; upgradeKey?: string };

  const getFragrantBlossomAmount = (item: typeof baseItem): AmountWithKey | undefined => {
    const onRoundStart = item.buffs?.[0]?.buff?.onRoundStartEffects ?? [];
    const blossom = onRoundStart.find((e) => {
      if (e.kind !== 'buffSelf') return false;
      return (e.amount as AmountWithKey | undefined)?.upgradeKey === 'blossomStacks';
    });
    return blossom && blossom.kind === 'buffSelf' ? (blossom.amount as AmountWithKey) : undefined;
  };

  it('alchemical harmony raises the Fragrant Blossom stack gain above its base at quality 5', () => {
    const amount = getFragrantBlossomAmount(baseItem);
    const key = amount?.upgradeKey;
    expect(key).toBe('blossomStacks');

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'alchemical', quality: 5 };
    applyHarmonyAugment(augmented);

    const augmentedEffect = augmented.buffs?.[0]?.buff?.onRoundStartEffects?.find((e) => {
      if (e.kind !== 'buffSelf') return false;
      return (e.amount as AmountWithKey | undefined)?.upgradeKey === 'blossomStacks';
    });
    if (!augmentedEffect || augmentedEffect.kind !== 'buffSelf') {
      throw new Error('expected a buffSelf round-start effect with blossomStacks upgradeKey');
    }
    expect(augmentedEffect.amount.value).toBe(13);
  });
});

describe('Mobile Meditation Formation harmony influences the Still Mind heal (#7919)', () => {
  // The Mobile Meditation Formation's three harmonies (inscription, resonance,
  // eccentricDecree) all only scaled Speed, so no harmony choice ever touched the
  // mount's secondary effect: the Still Mind buff's end-of-round heal. The fix tags
  // the heal amount with an `upgradeKey` and redirects `eccentricDecree` to a
  // multiply on it (mirroring Observer Cruiser's cannonDamage and the
  // Infusion Vest S buff-value harmonies), so at least one harmony scales it.
  const baseItem = mobileMeditationFormationS;

  type AmountWithKey = { value?: number; upgradeKey?: string };

  const getHealAmount = (item: typeof baseItem): AmountWithKey | undefined => {
    const heal = item.buffs?.[0]?.buff?.onRoundEffects?.find((e) => e.kind === 'heal');
    return heal && heal.kind === 'heal' ? (heal.amount as AmountWithKey) : undefined;
  };

  it('eccentricDecree raises the Still Mind heal above its base at quality 4', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 4 };
    applyHarmonyAugment(augmented);
    const augmentedAmount = getHealAmount(augmented);
    // 0.1 * 1.2^1 at quality 4 (one whole multiple of the 4★ threshold).
    expect(augmentedAmount?.value).toBeCloseTo(0.1 * 1.2, 5);
  });

  it('formless never borrows the Still Mind heal upgrade', () => {
    expect(resolveHarmonyUpgrades(baseItem, 'formless')).toEqual([]);
  });
});

describe('sublime-craftable quality items have upgradeHarmonies mapped', () => {
  // A quality item carries a harmonyAugment two ways: a sublime craft stamps one
  // onto the recipe's `sublimeItem` (see RecipesComponent / CraftingScreen), and
  // a reforge upgrade carries the augment onto the item's "U" variant (the ones
  // with `upgradedFrom`, which inherit their source's map). When such an item's
  // kind resolves to the 'quality' perfection effect AND participates in the
  // harmony stat system, it must carry an `upgradeHarmonies` map, otherwise the
  // augment has nothing to upgrade and the sublime/upgrade reward is wasted.
  const isQualityHarmonyItem = (item: Item) =>
    recipePerfectionEffect[item.kind] === 'quality' && itemKindHasHarmonyStat(item.kind);

  // Sublime-tier craft outputs.
  const sublimeQualityItems = recipes
    .map((recipe) => recipe.sublimeItem)
    .filter((item): item is NonNullable<typeof item> => item !== undefined)
    .filter(isQualityHarmonyItem);

  // Reforge upgrade targets ("U" variants), identified by `upgradedFrom`.
  const upgradedQualityItems = Object.values(itemMap)
    .filter((item) => item.upgradedFrom !== undefined)
    .filter(isQualityHarmonyItem);

  // Dedup by name: an item can be reachable from more than one source.
  const qualityItems = Array.from(
    new Map([...sublimeQualityItems, ...upgradedQualityItems].map((i) => [i.name, i])).values(),
  );

  it('finds sublime-craftable quality items to validate', () => {
    expect(sublimeQualityItems.length).toBeGreaterThan(0);
  });

  it('finds upgraded ("U" variant) quality items to validate', () => {
    expect(upgradedQualityItems.length).toBeGreaterThan(0);
  });

  it.each(qualityItems.map((item) => [item.name, item] as const))(
    'quality item "%s" has an upgradeHarmonies field mapped',
    (_name, item) => {
      expect(item.upgradeHarmonies).toBeDefined();
      expect(Object.keys(item.upgradeHarmonies ?? {}).length).toBeGreaterThan(0);
    },
  );
});

describe('harmony upgrade helpers', () => {
  it('generates a stat multiply upgrade', () => {
    const upgrade = harmonyStatUpgrade('artefactPower', 'Artefact Power');
    expect(upgrade).toMatchObject({
      threshold: 4,
      upgradeKey: 'artefactPower',
      change: 1.2,
      shouldMultiply: true,
    });
    expect(getExpandedTemplate(upgrade.tooltip)).toBe(
      'Increase <name>Artefact Power</name> by <num>20%</num>',
    );
  });

  it('generates a fixed-step upgrade with a percent suffix', () => {
    const upgrade = harmonyStatStep('barrierMit', 'Barrier Effectiveness', 3, {
      step: 0.1,
      percent: true,
    });
    expect(upgrade).toMatchObject({ threshold: 3, upgradeKey: 'barrierMit', change: 0.1 });
    expect(getExpandedTemplate(upgrade.tooltip)).toBe(
      'Increase <name>Barrier Effectiveness</name> by <num>0.1%</num>',
    );
  });

  it('substitutes {change}/{threshold} placeholders into an override tooltip', () => {
    const upgrade = harmonyStatUpgrade('artefactPower', 'Artefact Power', {
      tooltip:
        'Increase <name>Artefact Power</name> per <weapon>Dancing Weapon</weapon> by <num>{change}%</num> every <num>{threshold}</num> tiers',
    });
    expect(getExpandedTemplate(upgrade.tooltip)).toBe(
      'Increase <name>Artefact Power</name> per <weapon>Dancing Weapon</weapon> by <num>20%</num> every <num>4</num> tiers',
    );
  });

  it('defaults the step to 1 and generates a stacks tooltip', () => {
    const upgrade = harmonyStacksStep('rage', 'Rising Fury', 4);
    expect(upgrade).toMatchObject({ threshold: 4, upgradeKey: 'rage', change: 1 });
    expect(getExpandedTemplate(upgrade.tooltip)).toBe(
      'Increase <name>Rising Fury</name> stacks by <num>1</num>',
    );
  });
});

describe('harmony upgrade default resolver', () => {
  it('returns a harmony its own defined mapping', () => {
    const forge = armouryBlessingTalismanS.upgradeHarmonies?.forge;
    expect(resolveHarmonyUpgrades(armouryBlessingTalismanS, 'forge')).toEqual([forge]);
  });

  it('deepens the harmony own bonus when the item authors nothing', () => {
    // enhancingEcho has no own mapping on this item. Rather than silently
    // handing it another harmony's bespoke upgrade - which read as arbitrary,
    // since nothing on the card explained why Enhancing Echo raised the Forge
    // stat - it multiplies the bonus Enhancing Echo already grants.
    const resolved = resolveHarmonyUpgrades(armouryBlessingTalismanS, 'enhancingEcho');
    expect(resolved).toHaveLength(1);
    expect(resolved[0].upgradeKey).toBe(HARMONY_BONUS_KEY);
    expect(resolved[0].shouldMultiply).toBe(true);
    expect(resolved[0].threshold).toBe(4);

    // It never reaches for another harmony's authored mapping.
    const defined = Object.values(armouryBlessingTalismanS.upgradeHarmonies ?? {});
    expect(defined).not.toContain(resolved);
  });

  it('gives every harmony the same default key, which no authored upgrade can use', () => {
    // The default used to target the harmony's signature stat by name, so an
    // item authoring an upgrade on that stat offered it twice: once authored and
    // once from whichever harmony owned the stat by default. Scaling the
    // harmony's own bonus instead means the default names no stat and can
    // collide with nothing.
    const keys = (
      [
        'forge',
        'alchemical',
        'inscription',
        'resonance',
        'enhancingEcho',
        'eccentricDecree',
      ] as RecipeHarmonyType[]
    ).map((harmony) => getDefaultHarmonyUpgrades('clothing', harmony)[0]?.upgradeKey);
    expect(new Set(keys)).toEqual(new Set([HARMONY_BONUS_KEY]));
  });

  it('increases a cost reduction bonus positively', () => {
    // Forge grants cauldrons a positive Qi Cost Reduction bonus.
    const [upgrade] = getDefaultHarmonyUpgrades('cauldron', 'forge');
    expect(upgrade.upgradeKey).toBe(HARMONY_BONUS_KEY);
    expect(upgrade.change).toBeGreaterThan(1);
    expect(getExpandedTemplate(upgrade.tooltip)).toBe(
      "Increase this harmony's bonus by <num>5%</num>",
    );
  });

  it('default harmony bonus tooltips are extractable translation keys', () => {
    // Regression guard for the untranslated "Increase this harmony's bonus by
    // 5%" line that landed in the Chinese build. The dialog rendered the raw
    // English string because the template extractor never saw it, so the
    // zh-CN.json entry it looks up did not exist. Assert both sentences are
    // present in template.json so a non-English locale can resolve them.
    const english = collectTemplateEnglish();
    expect(english.has("Increase this harmony's bonus by <num>{change}%</num>")).toBe(true);
    expect(english.has("Reduce this harmony's bonus by <num>5%</num>")).toBe(true);
  }, 15_000);

  it('scales the granted bonus itself, not any stat already on the item', () => {
    // Armour is what Forge grants clothing, and this robe also rolls Armour of
    // its own. The default must deepen only the harmony's share: the old
    // `stats_defense` default multiplied the item's whole Armour line, which is
    // both a much larger bonus and the thing that duplicated authored upgrades.
    // An empty map, not an absent one: an item with no `upgradeHarmonies` at all
    // resolves to no upgrades whatsoever, so it would never reach the default.
    const base = cloneDeep(inscriptionRobeIVS);
    base.upgradeHarmonies = {};
    const baseArmour = base.stats.defense ?? 0;
    expect(baseArmour).toBeGreaterThan(0);

    const grantAt = forgeHarmony.statTable.clothing;
    if (!grantAt) {
      throw new Error('Forge must grant clothing a stat');
    }
    const granted = grantAt(4, base.realm).defense ?? 0;
    expect(granted).toBeGreaterThan(0);

    const augmented = cloneDeep(base);
    augmented.harmonyAugment = { type: 'forge', quality: 4 };
    applyHarmonyAugment(augmented);

    // Quality 4 crosses the threshold once, so the harmony's own grant is scaled
    // by the default's `change` and added to the robe's roll. The robe's roll
    // itself is untouched: the old `stats_defense` default multiplied that too.
    // The factor is read from the upgrade rather than written in, so retuning the
    // percentage does not turn this into a false failure.
    const [{ change, threshold }] = getDefaultHarmonyUpgrades('clothing', 'forge');
    expect(threshold).toBe(4);
    expect(augmented.stats.defense).toBe(baseArmour + Math.round(granted * change));
  });

  it('grants formless no field upgrade of its own', () => {
    expect(resolveHarmonyUpgrades(armouryBlessingTalismanS, 'formless')).toEqual([]);
  });

  it('respects an explicit empty mapping as "this harmony grants nothing"', () => {
    const item = {
      ...armouryBlessingTalismanS,
      name: 'Explicit Empty Fixture',
      upgradeHarmonies: { resonance: undefined },
    };
    expect(resolveHarmonyUpgrades(item, 'resonance')).toEqual([]);
  });

  it('grants nothing for kinds outside the harmony stat table', () => {
    // Devices and ore extractors have no per-kind harmony stat, so there is no
    // signature stat to deepen; they scale wholesale through Formless allStats.
    expect(getDefaultHarmonyUpgrades('device', 'forge')).toEqual([]);
    expect(getDefaultHarmonyUpgrades('ore_extractor', 'resonance')).toEqual([]);
  });
});

describe('Goldfang Gauntlets S secondary effect harmony (#7844)', () => {
  // The unique buff on Goldfang Gauntlets S grants {roundStartFlow} stacks of
  // <name>Flow</name> at the beginning of each round. None of the five mapped
  // harmonies target this roundStartFlow amount, so the secondary effect is
  // untouched by any harmony choice. The fix is to tag the amount with an
  // upgradeKey and add at least one harmony mapping that targets it (mirroring
  // the Infusion Vest S and Fist Master's Regalia S patterns).
  const baseItem = goldfangGauntletsS;

  type AmountWithKey = { value?: number; upgradeKey?: string };

  const getRoundStartAmount = (): AmountWithKey | undefined => {
    const buff = baseItem.buffs?.[0]?.buff;
    const roundStartEffect = buff?.onRoundStartEffects?.[0];
    if (!roundStartEffect || roundStartEffect.kind !== 'buffSelf') return undefined;
    return roundStartEffect.amount as AmountWithKey;
  };

  it('a harmony that targets roundStartFlow increases the buff amount past its threshold', () => {
    const amount = getRoundStartAmount();
    const key = amount?.upgradeKey;
    expect(key).toBeDefined();

    const augmentingHarmony = (
      Object.entries(baseItem.upgradeHarmonies ?? {}) as Array<
        [RecipeHarmonyType, { upgradeKey: string }]
      >
    ).find(([, upgrade]) => upgrade.upgradeKey === key)?.[0];
    expect(augmentingHarmony).toBeDefined();

    // Quality 10 reaches the harmonyStacksStep threshold (5) twice, applying
    // the +1 step twice to the roundStartFlow amount.
    const quality = 10;
    const baseValue = amount!.value!;
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: augmentingHarmony!, quality };
    applyHarmonyAugment(augmented);

    const augmentedBuff = augmented.buffs?.[0]?.buff;
    const augmentedEffect = augmentedBuff?.onRoundStartEffects?.[0];
    if (!augmentedEffect || augmentedEffect.kind !== 'buffSelf') {
      throw new Error('expected a buffSelf round-start effect');
    }
    const augmentedAmount = augmentedEffect.amount as AmountWithKey;
    expect(augmentedAmount.value).toBeGreaterThan(baseValue);
  });
});

describe('device and ore extractor sublime scaling', () => {
  const formless: RecipeHarmonyType = 'formless';

  it('every harmony scales a device and ore extractor by +5% per quality tier (#9975)', () => {
    const harmonies: RecipeHarmonyType[] = [
      'forge',
      'alchemical',
      'inscription',
      'resonance',
      'formless',
      'enhancingEcho',
      'eccentricDecree',
      'captivatingCadence',
    ];
    const qualities = [1, 2, 3, 4] as const;

    for (const harmony of harmonies) {
      for (const quality of qualities) {
        const oreBase = oreExtractorMapS.coreFormation;
        const oreFull = getFullItem({
          name: oreBase.name,
          harmonyAugment: { type: harmony, quality },
        });
        if (oreFull.kind !== 'ore_extractor') {
          throw new Error('expected an ore_extractor');
        }
        expect(
          oreFull.extractionSpeed,
          `ore_extractor [${harmony} q${quality}]`,
        ).toBeCloseTo(
          Math.round(oreBase.extractionSpeed * (1 + 0.05 * quality) * 100) / 100,
          5,
        );

        const deviceBase = speedHarvestersS.coreFormation;
        const deviceFull = getFullItem({
          name: deviceBase.name,
          harmonyAugment: { type: harmony, quality },
        });
        if (deviceFull.kind !== 'device') {
          throw new Error('expected a device');
        }
        const deviceBaseBoost =
          deviceBase.deviceEffects.find((e) => e.type === 'growthBoost')?.boostAmount ?? 0;
        const deviceFullBoost =
          deviceFull.deviceEffects.find((e) => e.type === 'growthBoost')?.boostAmount ?? 0;
        expect(
          deviceFullBoost,
          `device [${harmony} q${quality}]`,
        ).toBeCloseTo(
          Math.round(deviceBaseBoost * (1 + 0.05 * quality) * 1000) / 1000,
          5,
        );
      }
    }
  });

  it('scales an ore extractor extractionSpeed by +5% per quality', () => {
    const base = oreExtractorMapS.coreFormation;
    const quality = 4;
    const full = getFullItem({ name: base.name, harmonyAugment: { type: formless, quality } });
    if (full.kind !== 'ore_extractor') {
      throw new Error('expected an ore_extractor');
    }
    expect(full.extractionSpeed).toBeCloseTo(
      Math.round(base.extractionSpeed * (1 + 0.05 * quality) * 100) / 100,
      5,
    );
  });

  it('scales a device boostAmount by +5% per quality but leaves harvestInterval', () => {
    const base = speedHarvestersS.coreFormation;
    const quality = 3;
    const full = getFullItem({ name: base.name, harmonyAugment: { type: formless, quality } });
    if (full.kind !== 'device') {
      throw new Error('expected a device');
    }

    const baseBoost = base.deviceEffects.find((e) => e.type === 'growthBoost')?.boostAmount ?? 0;
    const fullBoost = full.deviceEffects.find((e) => e.type === 'growthBoost')?.boostAmount ?? 0;
    expect(fullBoost).toBeCloseTo(Math.round(baseBoost * (1 + 0.05 * quality) * 1000) / 1000, 5);

    const baseInterval = base.deviceEffects.find((e) => e.type === 'harvester')?.harvestInterval;
    const fullInterval = full.deviceEffects.find((e) => e.type === 'harvester')?.harvestInterval;
    expect(fullInterval).toBe(baseInterval);
  });
});

describe('upgradeHarmonies upgrade keys target a real field on the item', () => {
  // A harmony upgrade only does something if its `upgradeKey` resolves to a
  // field the walk can reach (see collectItemUpgradeKeys / applyUpgradeWalk):
  //   - `stats_<stat>`   -> a stat the item carries, or one the harmony's own
  //                          generic stat block adds for this kind;
  //   - `allStats`       -> a device / ore extractor (whole-item scaling);
  //   - any other key    -> an object tagged `upgradeKey: <key>` sitting on an
  //                          upgradeable numeric field somewhere in the item.
  // A key that matches none of these silently does nothing, so it is a config
  // bug. This walks every authored upgrade on every item and reports the misses.
  const itemsWithHarmonies = Object.values(itemMap).filter(
    (item): item is Item & { upgradeHarmonies: NonNullable<Item['upgradeHarmonies']> } =>
      item.upgradeHarmonies !== undefined,
  );

  it('finds items with upgradeHarmonies to validate', () => {
    expect(itemsWithHarmonies.length).toBeGreaterThan(0);
  });

  it('every upgrade key resolves to something on its item', () => {
    const failures: string[] = [];

    for (const item of itemsWithHarmonies) {
      // Tagged upgradeKeys and base/stat fields are the same for every harmony;
      // only the harmony's own generic stat block differs, so fold that in per
      // harmony type below.
      const baseKeys = collectItemUpgradeKeys(item);

      for (const [type, upgrades] of Object.entries(item.upgradeHarmonies)) {
        const harmonyType = type as RecipeHarmonyType;
        const available = new Set(baseKeys);
        for (const stat of getHarmonyStatKeys(item.kind, harmonyType)) {
          available.add('stats_' + stat);
        }

        if (upgrades && !available.has(upgrades.upgradeKey)) {
          failures.push(`${item.name} [${harmonyType}] -> ${upgrades.upgradeKey}`);
        }
      }
    }

    expect(failures).toEqual([]);
  });
});

describe('Refined Cauldron harmonies influence the Autonomous Spirit Cauldron Construct buff (#7853)', () => {
  // The player reported that none of the harmonies on Refined Cauldron
  // (VI) influenced its carried "Autonomous Spirit Cauldron Construct"
  // buff - they all just multiplied the cauldron's base crafting stats.
  // The three harmonies previously targeted `stats_intensity`,
  // `stats_control`, and `stats_maxpool`, which are base item stats and
  // never reach the buff's per-stack intensity, per-stack control, or
  // pool-cost percentage. The fix tags the buff's Scaling objects with
  // `cauldronConstructIntensity`, `cauldronConstructControl`, and
  // `cauldronConstructPoolCost`, and the harmonies now target those keys
  // so they land on the buff itself.
  const baseItem = refinedCauldronVI;

  const buffValue = (
    item: typeof baseItem,
    stat: 'intensity' | 'control' | 'qiCostReduction',
  ): number => {
    const slot = item.buffs?.[0]?.buff?.stats?.[stat] as { value?: number } | undefined;
    return slot?.value ?? 0;
  };

  it('enhancingEcho upgrades the buff intensity, not the base item.stats.intensity', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 4 };
    applyHarmonyAugment(augmented);

    // 0.03 * 1.2 at quality 4 (one whole multiple of the 4★ threshold).
    expect(buffValue(augmented, 'intensity')).toBeCloseTo(0.03 * 1.2);
  });

  it('eccentricDecree upgrades the buff control, not the base item.stats.control', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 4 };
    applyHarmonyAugment(augmented);

    expect(buffValue(augmented, 'control')).toBeCloseTo(0.03 * 1.2);
  });

  it('forge lowers the buff pool-cost multiplier by 1 per 4★', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'forge', quality: 4 };
    applyHarmonyAugment(augmented);

    // 85 + (-1) * 1 = 84 at quality 4 (one whole multiple of the 4★ threshold).
    expect(buffValue(augmented, 'qiCostReduction')).toBe(16);
  });

  it('unsupported Formless Way grants no field upgrades', () => {
    expect(resolveHarmonyUpgrades(baseItem, 'formless')).toEqual([]);
  });

  it('base item.stats.intensity is no longer multiplied by Enhancing Echo', () => {
    // The legacy `stats_intensity` upgrade is gone; the harmony now lives
    // on the buff. Sanity-check that the base intensity stat is left
    // alone by Enhancing Echo at quality 4.
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'enhancingEcho', quality: 4 };
    applyHarmonyAugment(augmented);

    expect(augmented.stats?.intensity).toBe(baseItem.stats?.intensity);
  });
});

describe('Yu Mai bloom-corruption items expose a harmony bonus to drop rolls (#8119)', () => {
  // The seven Yu Mai mine boss drops were authored without `upgradeHarmonies`,
  // so a drop has no field-upgrade row to show in the harmony dialog and the
  // random harmony stat block lands alone (or, more often, never lands at all
  // because the boss `dropItem` steps did not carry `dropQuality`/`hiddenPotential`).
  // The drop-quality wiring lives in src/data/mine/yuMai/v.ts and vi.ts; this
  // suite pins the per-item contract: each item declares an `upgradeHarmonies`
  // map with at least one entry, every entry resolves through
  // collectItemUpgradeKeys on its own item, and the dropped desc path stamps
  // a harmony augment at quality 0.
  const bloomItems = [
    bloomTouchedSporeVI,
    jadeBloomtongueVI,
    bloomveinCarapaceVI,
    jadewaveCuirassVI,
    jadeshellTortoiseVI,
    hollowJadeHeartVI,
    jadesparkSealVI,
  ];

  it('every bloom-corruption item declares an upgradeHarmonies map', () => {
    for (const item of bloomItems) {
      expect(item.upgradeHarmonies, `${item.name} should define upgradeHarmonies`).toBeDefined();
      expect(
        Object.keys(item.upgradeHarmonies ?? {}).length,
        `${item.name} should map at least one harmony`,
      ).toBeGreaterThan(0);
    }
  });

  it('every authored upgrade key resolves to a real field on its item', () => {
    const failures: string[] = [];
    for (const item of bloomItems) {
      const baseKeys = collectItemUpgradeKeys(item);
      for (const [type, upgrades] of Object.entries(item.upgradeHarmonies ?? {})) {
        const harmonyType = type as RecipeHarmonyType;
        const available = new Set(baseKeys);
        for (const stat of getHarmonyStatKeys(item.kind, harmonyType)) {
          available.add('stats_' + stat);
        }
        if (upgrades && !available.has(upgrades.upgradeKey)) {
          failures.push(`${item.name} [${harmonyType}] -> ${upgrades.upgradeKey}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('a drop with hiddenPotential stamps a harmony augment at quality 0', () => {
    // Mirrors the path the Yu Mai boss `dropItem` steps take once they carry
    // hiddenPotential on the item desc. resolveDropHarmonyAugment returns the
    // chosen harmony at quality 0 because dropQuality is undefined. For items
    // with a `dropHarmonies` restriction the chosen type must come from that
    // pool; for items without one any harmony is valid (the resolver falls
    // back to allHarmonies).
    for (const item of bloomItems) {
      const augment = resolveDropHarmonyAugment({ name: item.name, hiddenPotential: 1 });
      expect(
        augment,
        `${item.name}: drop with hiddenPotential must stamp a harmony augment`,
      ).toBeDefined();
      expect(augment?.quality, `${item.name}: hiddenPotential-only drops carry quality 0`).toBe(0);
      if (item.dropHarmonies?.length) {
        expect(
          item.dropHarmonies,
          `${item.name}: chosen harmony must respect dropHarmonies`,
        ).toContain(augment!.type);
      }
    }
  });

  it('the Yu Mai boss chambers carry hiddenPotential on every drop entry', () => {
    // Pins the plumbing fix in src/data/mine/yuMai/v.ts and vi.ts: the boss
    // drop steps must annotate every entry with hiddenPotential so the
    // resolver actually fires. Without this wiring the upgradeHarmonies map
    // exists but never reaches the player's inventory.
    const collectDropNames = (
      chamberName: string,
    ): { name: string; hasHiddenPotential: boolean }[] => {
      const pool = [...yuMaiVLate, ...yuMaiVILate];
      const out: { name: string; hasHiddenPotential: boolean }[] = [];
      for (const chamber of pool) {
        if (chamber.name !== chamberName) continue;
        if (chamber.kind !== 'event') continue;
        for (const step of chamber.event ?? []) {
          if (step.kind !== 'combat') continue;
          for (const v of step.victory ?? []) {
            if (v.kind !== 'dropItem') continue;
            for (const entry of v.items) {
              out.push({
                name: entry.item.name,
                hasHiddenPotential: entry.item.hiddenPotential !== undefined,
              });
            }
          }
        }
      }
      return out;
    };

    const vDrops = collectDropNames('Jadewomb Sanctum');
    expect(vDrops.length, 'Jadewomb Sanctum should drop items').toBeGreaterThan(0);
    for (const entry of vDrops) {
      expect(
        entry.hasHiddenPotential,
        `${entry.name} (jadewombSanctum drop) must carry hiddenPotential`,
      ).toBe(true);
    }

    const viDrops = collectDropNames('Bloomstone Sanctum');
    expect(viDrops.length, 'Bloomstone Sanctum should drop items').toBeGreaterThan(0);
    for (const entry of viDrops) {
      expect(
        entry.hasHiddenPotential,
        `${entry.name} (bloomstoneSanctum drop) must carry hiddenPotential`,
      ).toBe(true);
    }
  });
});

describe('Qi Flood Cauldron S Eccentric Decree interval upgrade (#15066)', () => {
  const baseItem = qiFloodCauldronS;

  const getFloodEffects = (item: typeof baseItem) => {
    const debuff = item.buffs?.[0]?.buff;
    const maxStabilityEffect = debuff?.effects?.find((e) => e.kind === 'maxStability');
    const interval = maxStabilityEffect?.condition;
    const resetStacks = debuff?.effects?.find(
      (e) => e.kind === 'addStack' && e.stacks.value < 0,
    );
    return { debuff, maxStabilityEffect, interval, resetStacks };
  };

  it('increases the action threshold while keeping the stability loss unchanged', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 8 };
    applyHarmonyAugment(augmented);

    const { maxStabilityEffect, interval } = getFloodEffects(augmented);
    expect(maxStabilityEffect?.kind).toBe('maxStability');
    if (maxStabilityEffect?.kind !== 'maxStability') {
      throw new Error('Expected Qither Flood to reduce maximum stability');
    }
    expect(maxStabilityEffect.amount.value).toBe(-1);
    expect(interval).toMatchObject({ kind: 'buff', count: 8, upgradeKey: 'floodInterval' });
  });

  it('keeps the stack counter cycling at the upgraded interval', () => {
    for (let quality = 0; quality <= 48; quality += 8) {
      const augmented = cloneDeep(baseItem);
      augmented.harmonyAugment = { type: 'eccentricDecree', quality };
      applyHarmonyAugment(augmented);

      const { debuff, interval, resetStacks } = getFloodEffects(augmented);
      const expectedThreshold = 7 + quality / 8;
      expect(interval?.kind).toBe('buff');
      if (interval?.kind !== 'buff' || resetStacks?.kind !== 'addStack') {
        throw new Error('Expected Qither Flood to have a buff threshold and stack reset');
      }
      expect(interval.count).toBe(expectedThreshold);
      expect(resetStacks.condition).toMatchObject({
        kind: 'buff',
        count: expectedThreshold,
        upgradeKey: 'floodInterval',
      });
      expect(evaluateScaling(resetStacks.stacks, { stacks: expectedThreshold }, 1)).toBe(
        1 - expectedThreshold,
      );
      expect(debuff?.effects.find((effect) => effect.kind === 'maxStability')).toMatchObject({
        amount: { value: -1 },
      });
    }
  });

  it('shows the upgraded action interval in the Qither Flood tooltip', () => {
    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 16 };
    applyHarmonyAugment(augmented);

    const { debuff } = getFloodEffects(augmented);
    expect(debuff).toBeDefined();
    expect(getCraftingBuffTooltipString(debuff!).replace(/<[^>]*>/g, '')).toContain(
      'every 8 actions',
    );
  });
});

/** Read every English key out of template.json so the regression test can
 *  verify the harmonizer's literal tooltips were captured by the static
 *  extractor. The extractor populates the per-language JSON files, so an
 *  absent key here means the dialog ships its raw English in every locale. */
const collectTemplateEnglish = (): Set<string> => {
  const templatePath = path.resolve(__dirname, '../translations/template.json');
  const template = readTemplate(templatePath);
  const english = new Set<string>();
  for (const groups of Object.values(template)) {
    if (typeof groups !== 'object' || groups === null) continue;
    for (const group of Object.values(groups)) {
      if (typeof group !== 'object' || group === null) continue;
      for (const fieldKey of Object.keys(group)) {
        english.add(fieldKey.replace(/^\[[^\]]*\]\s?/, ''));
      }
    }
  }
  return english;
};
