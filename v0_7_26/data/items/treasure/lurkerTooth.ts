import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/lurkerTooth.png';

export const lurkerTooth: TreasureItem = {
  kind: 'treasure',
  name: 'Lurker Tooth',
  description:
    'The tooth of a lurker from Lingyu Moor. Has little use beyond refining the qi contained within.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};
