import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import icon from '../../../assets/item/clothing/exaltedMountainArmor.png';

export const exaltedMountainArmor: ClothingItem = {
  kind: 'clothing',
  charisma: 307,
  stats: {
    defense: getClothingDefense('meridianOpening', 1.15),
    maxbarrier: Math.floor(getFlatHealth('meridianOpening', 'Middle') * 0.13),
    maxhp: Math.floor(getFlatHealth('meridianOpening', 'Middle') * 0.16),
  },
  name: 'Exalted Mountain Armor',
  displayName: 'Exalted Mountain Armour',
  description:
    'A fierce armour set of the Nine Mountain Sect, used to send a  clear message. The wearer of this armour is watched with keen interest, attack them if you dare.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const exaltedMountainArmorPlus: ClothingItem = {
  kind: 'clothing',
  charisma: 361,
  stats: {
    defense: getClothingDefense('meridianOpening', 1.15),
    maxbarrier: Math.floor(getFlatHealth('meridianOpening', 'Middle') * 0.18),
    maxhp: Math.floor(getFlatHealth('meridianOpening', 'Middle') * 0.2),
  },
  name: 'Exalted Mountain Armor+',
  displayName: 'Exalted Mountain Armour+',
  description:
    'A fierce armour set of the Nine Mountain Sect, used to send a  clear message. The wearer of this armour is watched with keen interest, attack them if you dare.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
};

export const exaltedMountainArmors = [exaltedMountainArmor, exaltedMountainArmorPlus];
