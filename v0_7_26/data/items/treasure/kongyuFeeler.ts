import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/kongyuFeeler.png';

export const kongyuFeeler: TreasureItem = {
  kind: 'treasure',
  name: 'Kongyu Feeler',
  description:
    'The delicate feelers of the Kongyu, perpetually tenderised by the boiling environs within which it lives, are said to be one of the most delicious delicacies available within the Meridian Opening realm. As a result, restaurants and chefs the realm over are always demanding more supply.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  valueTier: 2,
};
