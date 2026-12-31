import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import iconAsset from '../../../assets/item/clothing/lanternFestivalRobe.png';

export const lanternFestivalRobe: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.65),
  stats: {
    damageBoost: 6,
    healingBoost: 10,
    defense: getClothingDefense('pillarCreation', 0.5),
  },
  name: 'Lantern Festival Robe',
  description:
    'A robe worn by the shrine attendents from a forgotten era. Worn during the annual lantern festivals that were hosted across the entire expanse, these robes embodied the values that light and life had once again persevered. These festivals were an opportunity for all members of the world to return to their roots, make exchanges as equals, and even promote proliferation.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const lanternFestivalRobes = [lanternFestivalRobe];
