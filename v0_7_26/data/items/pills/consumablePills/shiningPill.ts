import { ConsumablePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/shiningPill.png';

export const shiningPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Shining Pill',
  description: `Imbued with the ancient flames of long forgotten alchemical masters, this pill burns away many of the user's undesirable traits. Tales of this pill still circulate amongst the upper class, speaking as if a new lease on life is given upon consumption.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 5,
  physicalStats: {},
  socialStats: {
    charisma: 50,
  },
  rawStats: {
    critchance: {
      value: 1,
      stat: undefined,
    },
    critmultiplier: {
      value: 3,
      stat: undefined,
    },
  },
  valueTier: 3,
};
