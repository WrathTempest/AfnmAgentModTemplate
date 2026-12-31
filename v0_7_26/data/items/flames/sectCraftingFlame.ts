import { FlameItem } from '../../../types/item';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/flame/NineMountainDiscipleFlame.png';

export const sectCraftingFlame: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'bodyForging',
    'Middle',
    {
      pool: 0.3,
      control: 0.2,
      intensity: 0.2,
    },
    'flame',
  ),
  name: 'Nine Mountain Disciple Flame',
  description:
    'A weak, smokey flame produced en-mass by the Nine Mountain Sect. Weak and fitful, without the vibrancy of a true flame, it does however serve to aid disciples starting on the path of the crafter produce their first recipes. It is said that such flames are broken from an ancient mother flame deep in the heart of the sect, but any elder asked denies such a source exists.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
  valueTier: 0,
};
