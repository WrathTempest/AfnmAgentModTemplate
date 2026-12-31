import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/congealedSoulQi.png';

export const congealedSoulQi: TreasureItem = {
  kind: 'treasure',
  name: 'Congealed Soul Qi',
  description:
    'When a soul of a sufficiently high cultivation realm dies, the power it gathered over its life does not simply disappear. Instead it reforms, a mass of corrupted qi, mystical soul-matter, and a ravenous hatred of the living. This esoteric substance is the remains of one of those hungry souls, the final remaining remnant of what was once a great cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 1.3,
};
