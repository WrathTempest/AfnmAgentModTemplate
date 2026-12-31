import { ConsumablePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/maxQiPool.png';

export const maxQiPoolPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Energy Expansion Pill',
  description: `Achieving a delicate and dangerous operation such as forcibly expanding a user's qi pool, this pill and it's related sibling line of tempering pills are considered the best of the best. The mysterious race who introduced these pills to the world have vanished from history and nearly all records. Either due to jealously from those who followed, or forces that are yet unknown, all thats left is the occasional find that leaves the world reeling and saddened by the loss of something so great.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 10,
  physicalStats: {},
  socialStats: {},
  rawStats: {
    maxpool: {
      value: 0.01,
      stat: 'maxpool',
    },
  },
  valueTier: 3,
};
