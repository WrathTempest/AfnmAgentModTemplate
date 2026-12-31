import icon from '../../../assets/item/treasure/boilingBreathPill.png';
import { MiscPillItem } from '../../../types/item';

export const boilingBreathPill: MiscPillItem = {
  kind: 'pill',
  pillKind: 'advancement',
  name: 'Boiling Breath Pill',
  description:
    'A pill that allows for the breathing of boiling, qi infused water. Used primarily by the fishermen of the Feiteng Lake, as it allows them to dive beneath the water to harvest the materials lying beneath.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};
