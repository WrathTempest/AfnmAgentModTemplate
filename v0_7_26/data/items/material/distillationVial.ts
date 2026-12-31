import { CraftingItem } from '../../../types/item';

import icon3 from '../../../assets/item/material/distillationVial.png';
import icon4 from '../../../assets/item/material/distillationVial4.png';
import icon5 from '../../../assets/item/material/distillationVial5.png';
import icon6 from '../../../assets/item/material/RefinementCrucible.png';

export const distillationVialIII: CraftingItem = {
  kind: 'material',
  name: 'Goldglass Distillation Vial',
  description:
    'A vial made of Goldglass, able to withstand the intense forces within a crafting cauldron. An essential part of any recipe that seeks to distil the raging energies of the herbs of higher realms into something tame enough to craft with.',
  icon: icon3,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const distillationVialIV: CraftingItem = {
  kind: 'material',
  name: 'Shadowglass Distillation Vial',
  description:
    'A vial made of Shadowglass, able to withstand the intense forces within a crafting cauldron. An essential part of any recipe that seeks to distil the raging energies of the herbs of higher realms into something tame enough to craft with.',
  icon: icon4,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
};

export const distillationVialV: CraftingItem = {
  kind: 'material',
  name: 'Three Layer Vial',
  description:
    'A vial reinforced with three layers of qi-treated materials. Its protective confines can preserve even the most potent of elixirs, and as such is an essential component of all higher realm alchemical processes.',
  icon: icon5,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
};

export const refinementCrucible: CraftingItem = {
  kind: 'material',
  name: 'Refinement Crucible',
  description:
    'A small stone crucible lined with compressed qi-reactive mineral. Built to withstand the forces involved in refining Life Flourishing spirit beast materials, as the grinding, crystallizing, and rendering processes would shatter a standard vial or cauldron.',
  // TODO: Replace with dedicated Refinement Crucible art asset
  icon: icon6,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
};

export const distillationVials = [
  distillationVialIII,
  distillationVialIV,
  distillationVialV,
  refinementCrucible,
];
