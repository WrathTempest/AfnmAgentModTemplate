import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/discipleSeal.png';

export const discipleSeal: TreasureItem = {
  kind: 'treasure',
  name: 'Nine Mountain Disciple Seal',
  description:
    'The seal of a Nine Mountain Sect Disciple. The back is inscribed with the disciples name and rank, and infused with qi to prevent forgery. Recovery of these seals is rewarded by the sect, to help them update their records of still living members.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  isCollectible: true,
};
