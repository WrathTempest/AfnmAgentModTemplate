import { ConsumablePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/artefactPowerPill.png';

export const artefactPowerPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Efficient Imbuement Pill',
  description: `The eons this world have persisted have brought out ingenuity in every discipline. Some pursued the limits of their form, while others became proficient at the tools they use. With the synthesization of this pill and it's sibling line, one race rose rapidly to become the hegemon of alchemy. Easily producing pills of this ilk and targeting exactly what the user desires, nobody could match their proficiency in this field. Even the name of this race is lost, but their products can still be found as deeply treasured items to this day.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 10,
  physicalStats: {},
  socialStats: {},
  rawStats: {
    artefactpower: {
      value: 0.01,
      stat: 'artefactpower',
    },
  },
  valueTier: 3,
};
