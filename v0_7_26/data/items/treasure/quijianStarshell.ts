import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/quijianStarshell.png';

export const quijianStarshell: TreasureItem = {
  kind: 'treasure',
  name: 'Quijian Starshell',
  description:
    'The star-studded shell of Quijian, still shimmering with the unsettling heavenly radiance it exhibited in life. Though processing this raw material is a complex affair, careful handling can produce stunning works of art.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  valueTier: 3,
};
