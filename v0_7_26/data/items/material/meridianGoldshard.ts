import { CraftingItem } from '../../../types/item';
import shardIcon from '../../../assets/item/breakthrough/meridianGoldshard.png';

export const meridianGoldshard: CraftingItem = {
  kind: 'material',
  name: 'Meridian Goldshard',
  description:
    'A bright seam runs through this narrow shard of gold. Corrosive qi gathers along the edge, prickling your fingers through its wrapping. Worked into Resonating Silver, it gives Meridian Cleansing Needles their ability to clear impurities.',
  icon: shardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  valueTier: 4,
};
