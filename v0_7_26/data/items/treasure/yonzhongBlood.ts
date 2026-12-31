import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/yonzhongBlood.png';

export const yonzhongBlood: TreasureItem = {
  kind: 'treasure',
  name: 'Yonzhong Blood',
  description:
    'The blood of a Yonzhong. Exposure to the intense flames of the Bifang Crane over a long period of time has given this blood a powerful resistance to heat. As a result, it has great utility in the tempering of equipment, and in proofing of crafting tools.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  valueTier: 3,
};
