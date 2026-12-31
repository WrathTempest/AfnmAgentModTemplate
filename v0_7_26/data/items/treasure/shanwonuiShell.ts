import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/shanwonuiShell.png';

export const shanwonuiShell: TreasureItem = {
  kind: 'treasure',
  name: 'Shanwonui Shell',
  description:
    'The Shanwonui uses the sticky substance its shell excretes to fix itself in place on the sheer cliffs of the Ascent when it sleeps. Boiling the shells allows crafters to extract this substance and form it into a general purpose adhesive.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  valueTier: 2,
};
