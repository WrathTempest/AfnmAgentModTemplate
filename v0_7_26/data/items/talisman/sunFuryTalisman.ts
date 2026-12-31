import { TalismanItem } from '../../../types/item';

import icon from '../../../assets/item/talisman/sunFuryTalisman.png';
import { sunfury } from '../../techniques/celestial/celestial';

export const sunFuryTalismanI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sunfury,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Sunfury Talisman (I)',
  description:
    'A talisman raging with barely-contained celestial qi. Imparts the benefits of Sunfury for a limited time.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const sunFuryTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: sunfury,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Sunfury Talisman (II)',
  description:
    'A talisman raging with barely-contained celestial qi. Imparts the benefits of Sunfury for a limited time.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const sunFuryTalismans = [sunFuryTalismanI, sunFuryTalismanII];
