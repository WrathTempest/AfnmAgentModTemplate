import type { ConsumablePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/earthveinPill.png';

export const earthveinPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Earthvein Pill',
  description:
    "Amber veins run through the ivory coating of this heavy pill. Its crystalline core has been refined to loosen a pillar's outer boundary, allowing the cultivator to extend the foundation without dismantling it.",
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
  max: 1,
  physicalStats: {},
  socialStats: {},
  flagEffect: { flag: 'bonusTiles', amount: 2 },
  tooltip: 'Increase maximum pillar size by <num>2</num> tiles.',
};
