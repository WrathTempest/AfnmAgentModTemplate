import { CraftingItem } from '../../../../types';
import weatheredMonkrootIconAsset from '../../../../assets/item/material/WeatheredMonkroot.png';

export const weatheredMonkroot: CraftingItem = {
  kind: 'material',
  name: 'Weathered Monkroot',
  description:
    "A particularly pungent root plant. So much so that bans slowly began being issued on it's cultivation in high traffic or public gardens. Despite the troubles, it is an alchemist's most sought after herb, for it's use within numerous heaven defying cauldrons creation.",
  icon: weatheredMonkrootIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
