import { CraftingItem } from '../../../../types';
import wandererSPodIconAsset from '../../../../assets/item/material/WanderersPod.png';

export const wanderersPod: CraftingItem = {
  kind: 'material',
  name: "Wanderer's Pod",
  description:
    'Similar in look to mortal vegetables, the pod within contains the entirety of the essence of the plant. When processed it imbues that intense qi into anything with almost no friction nor drawbacks.',
  icon: wandererSPodIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
