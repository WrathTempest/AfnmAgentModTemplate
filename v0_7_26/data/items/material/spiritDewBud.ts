import { CraftingItem } from '../../../types';

import icon from '../../../assets/item/material/spiritDewBud.png';

export const spiritDewBud: CraftingItem = {
  kind: 'material',
  name: 'Spirit Dew Bud',
  description:
    "A crystalline bud that shimmers with pure, concentrated essence, its droplets containing the most refined and potent qi known to cultivators. When meticulously refined, this delicate bud can be transformed into elixirs that expand a cultivator's meridians, pushing their qi capacity to unprecedented heights and allowing them to breakthrough barriers that would typically take years of arduous meditation to overcome.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
