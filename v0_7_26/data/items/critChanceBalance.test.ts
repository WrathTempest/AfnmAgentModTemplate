import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { consideredEnchantments } from '../enchantment/talisman/considered';
import { pinpointEnchantments } from '../enchantment/clothing/pinpoint';
import { harmonyStatTables } from '../../harmony/statTables';
import type { ArtefactItem, TalismanItem } from '../../types/item';
import { applyHarmonyAugment } from '../../util/harmonyAugment';
import {
  crystallineConduit,
  crystallineConduitPlus,
  crystallineConduitS,
  crystallineConduitUVI,
} from './clothing/crystallineConduit';
import {
  cloudMastersRegalia,
  cloudMastersRegaliaPlus,
  cloudMastersRegaliaS,
  cloudMastersRegaliaUVI,
} from './clothing/cloudMastersRegalia';
import { deadlyEyePillMap } from './pills/combatPills/deadlyEyePill';
import {
  critSurgeTalismanMap,
  critSurgeTalismanPlusMap,
  critSurgeTalismanSMap,
} from './talisman/critSurgeTalisman';
import {
  darkRageTalismanR3,
  darkRageTalismanR4,
  darkRageTalismanR5,
} from './talisman/darkRageTalisman';

const buffCritChance = (item: TalismanItem): number =>
  item.buffs?.[0]?.buff.stats?.critchance?.value ?? 0;

const buffCritCap = (item: TalismanItem): number =>
  item.buffs?.[0]?.buff.stats?.critchance?.max?.value ?? 0;

describe('critical chance equipment balance', () => {
  it('grants one point of critical chance per harmony quality', () => {
    expect(harmonyStatTables.inscription.talisman?.(1, 'coreFormation')).toEqual({
      critchance: 1,
    });
    expect(harmonyStatTables.inscription.talisman?.(12, 'lifeFlourishing')).toEqual({
      critchance: 12,
    });
    expect(harmonyStatTables.enhancingEcho.artefact?.(12, 'lifeFlourishing')).toEqual({
      critchance: 12,
    });
  });

  it('keeps the default harmony upgrade while reducing a 12-quality bonus to 14', () => {
    const talisman: TalismanItem = {
      kind: 'talisman',
      name: 'Test Crit Talisman',
      description: 'Test item.',
      icon: '',
      stacks: 1,
      rarity: 'incandescent',
      realm: 'lifeFlourishing',
      combatStats: {},
      buffs: [],
      upgradeHarmonies: {},
      harmonyAugment: { type: 'inscription', quality: 12 },
    };
    const artefact: ArtefactItem = {
      kind: 'artefact',
      name: 'Test Crit Artefact',
      description: 'Test item.',
      icon: '',
      stacks: 1,
      rarity: 'incandescent',
      realm: 'lifeFlourishing',
      combatStats: {},
      techniques: [],
      upgradeHarmonies: {},
      harmonyAugment: { type: 'enhancingEcho', quality: 12 },
    };

    applyHarmonyAugment(talisman);
    applyHarmonyAugment(artefact);

    expect(talisman.combatStats?.critchance).toBe(14);
    expect(artefact.combatStats?.critchance).toBe(14);
  });

  it('halves enchantment realm growth without reducing rarity growth', () => {
    const considered = consideredEnchantments.find(
      (enchantment) =>
        enchantment.realm === 'lifeFlourishing' && enchantment.rarity === 'transcendent',
    );
    const pinpoint = pinpointEnchantments.find(
      (enchantment) =>
        enchantment.realm === 'lifeFlourishing' && enchantment.rarity === 'transcendent',
    );

    expect(considered?.combatStats.critchance).toBe(15);
    expect(pinpoint?.combatStats?.critchance).toBe(12);
  });

  it('raises the Crit Surge floor and compresses its realm growth', () => {
    expect(buffCritChance(critSurgeTalismanMap.bodyForging)).toBe(10);
    expect(buffCritChance(critSurgeTalismanMap.lifeFlourishing)).toBe(20);
    expect(buffCritChance(critSurgeTalismanPlusMap.bodyForging)).toBe(12);
    expect(buffCritChance(critSurgeTalismanPlusMap.lifeFlourishing)).toBe(24.5);
    expect(buffCritChance(critSurgeTalismanSMap.bodyForging)).toBe(15);
    expect(buffCritChance(critSurgeTalismanSMap.lifeFlourishing)).toBe(30);
  });

  it('limits the sublime Crit Surge harmony upgrade to ten percent per threshold', () => {
    const talisman = cloneDeep(critSurgeTalismanSMap.lifeFlourishing);
    talisman.harmonyAugment = { type: 'resonance', quality: 12 };

    applyHarmonyAugment(talisman);

    expect(buffCritChance(talisman)).toBeCloseTo(39);
  });

  it('compresses passive and conditional equipment progressions', () => {
    expect([
      cloudMastersRegalia.stats.critchance,
      cloudMastersRegaliaPlus.stats.critchance,
      cloudMastersRegaliaS.stats.critchance,
      cloudMastersRegaliaUVI.stats.critchance,
    ]).toEqual([4, 7, 9, 12]);

    const conduitCaps = [
      crystallineConduit,
      crystallineConduitPlus,
      crystallineConduitS,
      crystallineConduitUVI,
    ].map((item) => item.buffs?.[0]?.buff.stats?.critchance?.max?.value ?? 0);
    expect(conduitCaps).toEqual([10, 20, 30, 40]);
    for (const item of [
      crystallineConduit,
      crystallineConduitPlus,
      crystallineConduitS,
      crystallineConduitUVI,
    ]) {
      const stats = item.buffs?.[0]?.buff.stats;
      const capSteps = (stat: 'barrierMitigation' | 'critchance' | 'cloudBoost' | 'power') =>
        (stats?.[stat]?.max?.value ?? 0) / (stats?.[stat]?.value ?? 1);
      expect(capSteps('critchance')).toBeCloseTo(capSteps('barrierMitigation'));
      expect(capSteps('critchance')).toBeCloseTo(capSteps('cloudBoost'));
      expect(capSteps('critchance')).toBeCloseTo(capSteps('power'));
    }
    expect([
      buffCritCap(darkRageTalismanR3),
      buffCritCap(darkRageTalismanR4),
      buffCritCap(darkRageTalismanR5),
    ]).toEqual([30, 35, 40]);
  });

  it('raises the Deadly Eye floor while reducing realm growth', () => {
    const bodyForgingEffect = deadlyEyePillMap.bodyForging.effects[0];
    const lifeFlourishingEffect = deadlyEyePillMap.lifeFlourishing.effects[0];
    if (bodyForgingEffect.kind !== 'buffSelf' || lifeFlourishingEffect.kind !== 'buffSelf') {
      throw new Error('Deadly Eye pills must apply their buff to the player');
    }

    expect(bodyForgingEffect.buff.stats?.critchance?.value).toBe(6);
    expect(lifeFlourishingEffect.buff.stats?.critchance?.value).toBe(9);
  });
});
