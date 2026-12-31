import { CraftingItem } from '../../../types/item';

import flowerIcon from '../../../assets/item/material/jiankangFlower.png';
import distillationIcon from '../../../assets/item/material/jiankangDistillation.png';

export const jiankangFlower: CraftingItem = {
  kind: 'material',
  name: 'Jiankang Flower',
  description:
    'The flower of the Jiankang plant. Touching it can cause sudden growths and cancers to spring up from the exposed skin, but careful processing can extract the vital healing energies contained within for use in pill refinement.',
  icon: flowerIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const jiankangDistillation: CraftingItem = {
  kind: 'material',
  name: 'Jiankang Distillation',
  description:
    'A distillation of the energies of the Jiankang Flower. Though still containing some of the chaotic potency its source exhibits, this fluid is far more manageable, and serves as a vital component in many healing pills.',
  icon: distillationIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const jiankang = [jiankangFlower, jiankangDistillation];
