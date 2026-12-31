import { OreExtractorItem } from '../../../types/item';
import { Rarity } from '../../../types/rarity';
import { Realm, realms, realmToTier } from '../../../types/realm';
import extractorIcon from '../../../assets/item/devices/oreExtractors.png';
import { deviceHarmonyUpgrade } from '../../../util/deviceHarmonyUpgrade';

const description =
  'A squat array of anchored drills and channelling conduits. Pressed into an exposed ore vein, it bores into the rock on its own and feeds a slow trickle of ore back through its conduits, delivered to a receiving chamber through an intricate network of formations.';

/** Base ores mined per month for an extractor of the given realm index. */
const baseRate = (index: number): number =>
  Math.round((0.5 + 0.25 * Math.max(0, index - 2)) * 100) / 100;

/**
 * Months of production each installed extractor can stockpile before pausing.
 * Caps the runaway effect of long player absences: an extractor fills for at
 * most this many months, then suspends accrual until the player returns.
 */
export const EXTRACTOR_STORAGE_MONTHS = 6;

/**
 * Ore extractors, one per realm in three crafted grades (looked up as e.g.
 * `oreExtractorMap.bodyForging`). Installed into a vein chamber inside a mine,
 * an extractor mines its vein's ore every month at its `extractionSpeed`
 * (fractional amounts accumulate). Higher grades and higher realms pull faster,
 * and a quality-tier craft raises the speed further.
 */
export const oreExtractorMap: Record<Realm, OreExtractorItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'ore_extractor',
      name: 'Ore Extractor (' + realmToTier[realm] + ')',
      description,
      icon: extractorIcon,
      stacks: 1,
      rarity: 'resplendent' as Rarity,
      realm,
      extractionSpeed: Math.round(baseRate(index) * 100) / 100,
    };
    return acc;
  },
  {} as Record<Realm, OreExtractorItem>,
);

export const oreExtractorMapPlus: Record<Realm, OreExtractorItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'ore_extractor',
      name: 'Ore Extractor+ (' + realmToTier[realm] + ')',
      description,
      icon: extractorIcon,
      stacks: 1,
      rarity: 'incandescent' as Rarity,
      realm,
      extractionSpeed: Math.round(baseRate(index) * 1.5 * 100) / 100,
    };
    return acc;
  },
  {} as Record<Realm, OreExtractorItem>,
);

export const oreExtractorMapS: Record<Realm, OreExtractorItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'ore_extractor',
      name: 'Ore Extractor S (' + realmToTier[realm] + ')',
      description,
      icon: extractorIcon,
      stacks: 1,
      rarity: 'transcendent' as Rarity,
      realm,
      extractionSpeed: Math.round(baseRate(index) * 2 * 100) / 100,
      upgradeHarmonies: deviceHarmonyUpgrade,
    };
    return acc;
  },
  {} as Record<Realm, OreExtractorItem>,
);

export const oreExtractorList: OreExtractorItem[] = [
  ...Object.values(oreExtractorMap),
  ...Object.values(oreExtractorMapPlus),
  ...Object.values(oreExtractorMapS),
];
