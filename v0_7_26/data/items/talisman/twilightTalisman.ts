import { TalismanItem } from '../../../types/item';
import { moonlight } from '../../techniques/celestial/celestial';

import icon from '../../../assets/item/talisman/twilightTalisman.png';

export const twilightTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: moonlight,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Twilight Talisman (II)',
  description:
    'This talisman is infused with the chilling power of moonlight, and can infuse that power into the wielder on command.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const twilightTalismans = [twilightTalismanII];
