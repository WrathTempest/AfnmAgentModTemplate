import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/nuyaoHeart.png';

export const nuyaoHeart: TreasureItem = {
  kind: 'treasure',
  name: 'Nuyao Heart',
  description:
    'The heart of a Nuyao Spellsinger. When qi is passed through it this grisly organ beats with renewed vigour. As a result, it is a crucial component of most alchemy pagodas, serving to fuel a flame for those crafters who have not claimed their own.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 4,
};
