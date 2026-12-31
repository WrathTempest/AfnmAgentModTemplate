import { ConsumablePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/maxHPPill.png';

export const maxHPPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Density Pill',
  description: `One of a series of tempering pills devised by a lost civilization. Once lauded as the golden race of alchemy, their sudden disappearance left the world reeling. The reliance on their advice, assistance, and creations was a large blow towards producing experts, and despite the world's greatest efforts in finding them, they never returned.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 10,
  physicalStats: {},
  socialStats: {},
  rawStats: {
    maxhp: {
      value: 0.01,
      stat: 'maxhp',
    },
  },
  valueTier: 3,
};
