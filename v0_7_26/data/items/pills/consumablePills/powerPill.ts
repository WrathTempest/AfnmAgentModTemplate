import { ConsumablePillItem } from '../../../../types';
import icon from '../../../../assets/item/pill/powerPill.png';

export const powerPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Empowering Pill',
  description: `One of a highly sought after line of tempering pills that appears only once every few centuries in Linghe. Archeologists and historians claim that these pills were once refined by master alchemists, while doubters believe these to be natural treasures no mortal could hope to create. Sources aside, it is a unanimous belief that nothing can compare to the tempering effect these pills have on a cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 10,
  physicalStats: {},
  socialStats: {},
  rawStats: {
    power: {
      value: 0.01,
      stat: 'power',
    },
  },
  valueTier: 3,
};
