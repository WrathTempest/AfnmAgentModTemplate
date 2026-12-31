import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/yaoyuSteak.png';

export const yaoyuSteak: TreasureItem = {
  kind: 'treasure',
  name: 'Yaoyu Steak',
  description:
    'A carefully cut slice of Yaoyu meat. Despite the difficulty of catching this fish, the sheer value of its meat drives fisherman to sail the boiling waters of the Feiteng Lake daily.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  valueTier: 2,
};
