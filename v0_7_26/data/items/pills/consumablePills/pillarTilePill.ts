import { ConsumablePillItem } from '../../../../types';
import iconAsset from '../../../../assets/item/pill/PillarExpansionPill.png';

export const pillarTilePill: ConsumablePillItem = {
  pillKind: 'consumable',
  max: 5,
  physicalStats: {},
  socialStats: {},
  flagEffect: {
    flag: `bonusTiles`,
    amount: 1,
  },
  kind: 'pill',
  name: 'Pillar Expansion Pill',
  description:
    "A wonderous pill with no official name. Those who could create such a pill have all vanished into the river of time, and this pill can only be described by it's heavenly effects. A cultivator's foundations are their lifeblood, much like one's pillar sets the stage for their success in the future. This pill does the impossible and forcibly expands one's maximum pillar size, a feat that is all but impossible in the modern day.",
  icon: iconAsset,
  tooltip: `Increased maximum pillar tiles by <num>1</num>.`,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
