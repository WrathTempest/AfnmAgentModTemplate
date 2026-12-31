import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/coreFragment.png';

export const pillarFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Pillar Fragment',
  description:
    'A fragment of a pillar partially formed within the body of a spirit beast. Though these parallel the pillar of a true cultivator in excruciating detail, no evidence has ever been found of a beast completing their pillar and forming a soul realm. Yet, the qither that emits from these shards are unmistakable in their similarity.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  isCollectible: true,
};
