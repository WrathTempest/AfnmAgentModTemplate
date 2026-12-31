import { Buff } from '../../../types/buff';
import { TalismanItem } from '../../../types/item';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

import icon from '../../../assets/item/talisman/gnawingShadowTalisman.png';
import { shadowSickness } from '../../mine/shadowSickness';

const gnawingShadow: Buff = {
  name: 'Gnawing Shadow',
  icon: icon,
  canStack: false,
  stats: {
    power: {
      value: Math.floor(getScaledStat('meridianOpening', 'Late', expectedPowerPerMuscle) * 0.5),
      stat: undefined,
    },
  },
  stacks: 1,
};

export const gnawingShadowTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: gnawingShadow,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Gnawing Shadow Talisman',
  description:
    'A talisman filled with the gnawing shadows that infest the Yinying mine. The bearer of this talisman is granted great strength, but every second it is worn saps their lifeforce.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};
