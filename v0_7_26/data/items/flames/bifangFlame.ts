import { FlameItem } from '../../../types/item';

import icon from '../../../assets/item/flame/bifangFlame.png';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

export const bifangFlame: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'meridianOpening',
    'Middle',
    {
      pool: 0.4,
      control: 0.3,
      intensity: 0.3,
    },
    'flame',
  ),
  name: 'Bifang Flame',
  description:
    'A crafting flame harvested from the corpse of a Bifang Crane. The heavenly fire burns as long as there is qi available to it, and can be controlled with pinpoint precision by a skilled wielder.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  valueTier: 0,
};
