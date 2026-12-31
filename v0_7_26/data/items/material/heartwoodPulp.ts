import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/HeartwoodPulp.png';

export const heartwoodPulp: CraftingItem = {
  kind: 'material',
  name: 'Heartwood Pulp',
  description:
    'Each year more cultivators are lost at the seventh wall, and each year the count of beasts rises further and further. The shards that produce this constantly rising apocalytic threat are a mystery, save to those few with the sight and the knowledge to find them. Yet even they are helpless to stop the oncoming tide, as no known method exists for halting such an incursion into our world.',
  icon: icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
};
