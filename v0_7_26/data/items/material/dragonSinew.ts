import { CraftingItem } from '../../../types';
import icon from '../../../assets/item/material/dragonSinew.png';

export const dragonSinew: CraftingItem = {
  kind: 'material',
  name: 'Dragon Sinew',
  description:
    'The tough connective tissue from dragon beasts. After careful extraction, these sinew become a extremely high end material for armourers. Currently a seldom seen material so finding any on the market is nearly impossible. Likewise, defeating a dragon strong enough to temper their tissue to this degree is an equally unlikely occurrence.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
