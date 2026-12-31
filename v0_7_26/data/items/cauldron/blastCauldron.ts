import { CauldronItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { realms, realmToTier, Realm } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/cauldron/blastCauldron.png';

export const blastCauldrons: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(e, 'Late', { pool: 0.2, control: 0, intensity: 0.13 }, 'cauldron'),
    critchance: 10,
  },
  name: `Blast Cauldron (${realmToTier[e]})`,
  description:
    "A cauldron designed for nothing more than to bombard its contents with qi. Though this often has little positive effect, sometimes it strikes it just right and forces great leaps in a fusion's progress.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const blastCauldronMap: Record<Realm, CauldronItem> = blastCauldrons.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);

export const blastCauldronsPlus: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(e, 'Late', { pool: 0.3, control: 0, intensity: 0.23 }, 'cauldron'),
    critchance: 15,
  },
  name: `Blast Cauldron+ (${realmToTier[e]})`,
  description:
    "A cauldron designed for nothing more than to bombard its contents with qi. Though this often has little positive effect, sometimes it strikes it just right and forces great leaps in a fusion's progress.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const blastCauldronPlusMap: Record<Realm, CauldronItem> = blastCauldronsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);

export const blastCauldronsS: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(e, 'Late', { pool: 0.4, control: 0, intensity: 0.33 }, 'cauldron'),
    critchance: 20,
  },
  name: `Blast Cauldron S (${realmToTier[e]})`,
  description:
    "A cauldron designed for nothing more than to bombard its contents with qi. Though this often has little positive effect, sometimes it strikes it just right and forces great leaps in a fusion's progress.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
  },
}));

export const blastCauldronSMap: Record<Realm, CauldronItem> = blastCauldronsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);

export const blastCauldronss = [...blastCauldrons, ...blastCauldronsPlus, ...blastCauldronsS];
