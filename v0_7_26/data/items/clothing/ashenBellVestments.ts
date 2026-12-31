import { ClothingItem } from '../../../types/item';
import { Realm, realms } from '../../../types/realm';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/clothing/ashenBellVestments.png';

export const ashenBellVestments: ClothingItem = {
  kind: 'clothing',
  name: 'Ashen Bell Vestments (III)',
  description:
    "Many of the treasures in the Treasure Vaults of the Nine Mountain Sect are items obtained from places beyond the walls of the sect. For eons they have collected the most valuable artefacts and inventions from the world, sometimes via exchange, but often via force. Few can resist the might of the nine mountains, and this practise has continued to reinforce the sect's standing as one of the elite.",
  icon,
  stacks: 1,
  realm: 'qiCondensation',
  rarity: 'incandescent',
  valueTier: 0,
  charisma: getClothingCharisma('qiCondensation', 1.2),
  stats: {
    defense: getClothingDefense('qiCondensation', 1.2),
    openerBoost: 25,
    finisherBoost: 25,
  },
};

const upgradeVestments = (
  previous: ClothingItem,
  realm: Realm,
  suffix: string,
  boost: number,
): ClothingItem => ({
  ...previous,
  name: `Ashen Bell Vestments (${suffix})`,
  realm,
  upgradedFrom: previous,
  minimumPotential: realms.indexOf(realm) + 1,
  charisma: getClothingCharisma(realm, 1.2),
  stats: {
    defense: getClothingDefense(realm, 1.2),
    openerBoost: boost,
    finisherBoost: boost,
  },
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_openerBoost', 'Opener Boost'),
    resonance: harmonyStatUpgrade('stats_finisherBoost', 'Finisher Boost'),
  },
});

export const ashenBellVestmentsIV = upgradeVestments(ashenBellVestments, 'coreFormation', 'IV', 30);
export const ashenBellVestmentsV = upgradeVestments(ashenBellVestmentsIV, 'pillarCreation', 'V', 35);
export const ashenBellVestmentsVI = upgradeVestments(ashenBellVestmentsV, 'lifeFlourishing', 'VI', 40);

export const ashenBellVestmentsList = [
  ashenBellVestments,
  ashenBellVestmentsIV,
  ashenBellVestmentsV,
  ashenBellVestmentsVI,
];
