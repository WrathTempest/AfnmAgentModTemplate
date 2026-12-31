import { ConsumablePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/crystalPressurizedPill.png';

export const crystalPressurizedPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Crystal Pressurized Pill',
  description: `An exceedingly rare pill, only capable of being made under the constant pressure of the <name>Feiteng Lake</name>. It nourishes the <name>Flesh</name> of those who consume it, imbibing a portion of the power of the lake's pressure on the consumer.`,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  kind: 'pill',
  max: 5,
  physicalStats: {
    flesh: 1,
  },
  socialStats: {},
};
