import { CauldronItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/simplifiedInsertionCauldron.png';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const simplifiedInsertionCauldrons: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    e === 'bodyForging' ? 'Late' : 'Middle',
    { pool: 0.7, control: 0.3, intensity: 0 },
    'cauldron',
  ),
  name: `Simplified Insertion Cauldron (${realmToTier[e]})`,
  description:
    "A crafting cauldron, carefully designed to simplify the material and qi insertion process, to improve a novice's control.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const simplifiedInsertionCauldronMap: Record<Realm, CauldronItem> =
  simplifiedInsertionCauldrons.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CauldronItem>,
  );

export const simplifiedInsertionCauldronsPlus: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    e === 'bodyForging' ? 'Late' : 'Middle',
    { pool: 0.8, control: 0.4, intensity: 0 },
    'cauldron',
  ),
  name: `Simplified Insertion Cauldron+ (${realmToTier[e]})`,
  description:
    "A crafting cauldron, carefully designed to simplify the material and qi insertion process, to improve a novice's control.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const simplifiedInsertionCauldronPlusMap: Record<Realm, CauldronItem> =
  simplifiedInsertionCauldronsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CauldronItem>,
  );

export const simplifiedInsertionCauldronsS: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    e,
    e === 'bodyForging' ? 'Late' : 'Middle',
    { pool: 0.9, control: 0.5, intensity: 0 },
    'cauldron',
  ),
  name: `Simplified Insertion Cauldron S (${realmToTier[e]})`,
  description:
    "A crafting cauldron, carefully designed to simplify the material and qi insertion process, to improve a novice's control.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_control', 'Qi Control'),
    resonance: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
  },
}));

export const simplifiedInsertionCauldronSMap: Record<Realm, CauldronItem> =
  simplifiedInsertionCauldronsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CauldronItem>,
  );

export const simplifiedInsertionCauldronss = [
  ...simplifiedInsertionCauldrons,
  ...simplifiedInsertionCauldronsPlus,
  ...simplifiedInsertionCauldronsS,
];
