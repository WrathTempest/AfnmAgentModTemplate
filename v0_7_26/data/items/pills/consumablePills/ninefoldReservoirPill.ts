import { ConsumablePillItem } from '../../../../types/item';
import icon from '../../../../assets/item/pill/NinefoldReservoirPill.png';

export const ninefoldReservoirPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Ninefold Reservoir Pill',
  description:
    'Nine blue rings show through the clear coating of this pill. A cold medicinal oil wets your fingers as you lift it from its fitted jade box, which bears the Nine Mountain Sect seal.',
  icon,
  stacks: 1,
  realm: 'qiCondensation',
  rarity: 'incandescent',
  valueTier: 0,
  max: 1,
  physicalStats: { flesh: 1, dantian: 1, meridians: 1, digestion: 1, eyes: 1, muscles: 1 },
  socialStats: {},
};
