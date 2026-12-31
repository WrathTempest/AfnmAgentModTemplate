import { CauldronItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/empoweredFusingCauldron.png';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const empoweredFusingCauldrons: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    'Middle',
    {
      pool: 0,
      control: 0,
      intensity: 1,
    },
    'cauldron',
  ),
  name: `Empowered Fusing Cauldron (${realmToTier[e]})`,
  description:
    'A cauldron shaped to increase the intensity with which the user can apply their qi, making fusing a final product easy.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const empoweredFusingCauldronMap: Record<Realm, CauldronItem> =
  empoweredFusingCauldrons.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CauldronItem>,
  );

export const empoweredFusingCauldronsPlus: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    'Middle',
    {
      pool: 0,
      control: 0,
      intensity: 1.2,
    },
    'cauldron',
  ),
  name: `Empowered Fusing Cauldron+ (${realmToTier[e]})`,
  description:
    'A cauldron shaped to increase the intensity with which the user can apply their qi, making fusing a final product easy.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const empoweredFusingCauldronPlusMap: Record<Realm, CauldronItem> =
  empoweredFusingCauldronsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CauldronItem>,
  );

export const empoweredFusingCauldronsS: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    'Middle',
    {
      pool: 0,
      control: 0,
      intensity: 1.4,
    },
    'cauldron',
  ),
  name: `Empowered Fusing Cauldron S (${realmToTier[e]})`,
  description:
    'A cauldron shaped to increase the intensity with which the user can apply their qi, making fusing a final product easy.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('stats_intensity', 'Qi Intensity'),
  },
}));

export const empoweredFusingCauldronSMap: Record<Realm, CauldronItem> =
  empoweredFusingCauldronsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CauldronItem>,
  );

export const empoweredFusingCauldronss = [
  ...empoweredFusingCauldrons,
  ...empoweredFusingCauldronsPlus,
  ...empoweredFusingCauldronsS,
];
