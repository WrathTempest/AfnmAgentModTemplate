import { ConsumablePillItem, PhysicalStatistic } from '../../../../types';
import pillIcon from '../../../../assets/item/pill/threefoldFoundation.png';

const choices: { stat: PhysicalStatistic; name: string; description: string }[] = [
  {
    stat: 'flesh',
    name: 'Threefold Ironflesh Pill',
    description:
      'Fine grey grains cover this firm pill. You feel their roughness through the thin paper wrapper.',
  },
  {
    stat: 'eyes',
    name: 'Threefold Clear Sight Pill',
    description:
      'A clear bead of medicine holds a pale yellow fleck at its centre. Held against the light, it casts a sharp spot across your fingers.',
  },
  {
    stat: 'muscles',
    name: 'Threefold Sinew Pill',
    description:
      'Red fibres wind tightly around this dark pill. Its bitter scent clings to your fingers after you unwrap it.',
  },
  {
    stat: 'meridians',
    name: 'Threefold Open Channel Pill',
    description:
      'Blue seams divide the white surface of this pill. A cool film of moisture gathers where it touches your palm.',
  },
  {
    stat: 'dantian',
    name: 'Threefold Deep Reservoir Pill',
    description:
      'This smooth black pill weighs heavily in your palm. A small depression in its surface holds a drop of clear medicinal oil.',
  },
  {
    stat: 'digestion',
    name: 'Threefold Insight Pill',
    description:
      'A pale green pill smells sharply of crushed grass. Its waxed wrapping keeps the fine powder from rubbing off on your fingers.',
  },
];

export const threefoldFoundationPills: ConsumablePillItem[] = choices.map((choice) => ({
  kind: 'pill',
  pillKind: 'consumable',
  name: choice.name,
  description: choice.description,
  icon: pillIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
  max: 3,
  consumptionGroup: 'Threefold Foundation',
  groupCap: 3,
  physicalStats: { [choice.stat]: 1 },
  socialStats: {},
}));
