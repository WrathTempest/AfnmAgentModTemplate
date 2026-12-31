import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/taohetiTongue.png';

export const taohetiTongue: TreasureItem = {
  kind: 'treasure',
  name: 'Taoheti Tongue',
  description:
    'The tongue of a Taoheti. The constant boiling of its normal domain combined with the qi infusing it has turned it supple and tender, making it a rare delicacy for gourmets.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
};
