import { BreakthroughItem } from '../../../types/item';

import icon from '../../../assets/item/breakthrough/coreDemonPill.png';

export const coreDemonPill: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Core Demon Pill',
  description:
    "On consumption of this pill the imbiber is sent into a deep meditative state, where they can confront what is colloquially and incorrectly referred to as their 'inner demons'. In the days of yore, this would have required fortune, focus, and no small amount of luck, but nowadays it is as simple as consuming a pill.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
