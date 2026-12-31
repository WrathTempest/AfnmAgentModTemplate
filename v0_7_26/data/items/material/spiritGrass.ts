import { CraftingItem } from '../../../types/item';

import glisteningSpiritGrassIcon from '../../../assets/item/material/glisteningSpiritGrass.png';
import greaterSpiritGrassIcon from '../../../assets/item/material/greaterSpiritGrass.png';
import infusedSpiritGrassIcon from '../../../assets/item/material/infusedSpiritGrass.png';
import lesserSpiritGrassIcon from '../../../assets/item/material/lesserSpiritGrass.png';
import livingSpiritGrassIcon from '../../../assets/item/material/livingSpiritGrass.png';

export const lesserSpiritGrass: CraftingItem = {
  kind: 'material',
  name: 'Lesser Spirit Grass',
  description: 'A herb grown in qi-rich soil. Contains small amounts of qi that can be refined.',
  icon: lesserSpiritGrassIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  valueTier: 0.5,
};

export const greaterSpiritGrass: CraftingItem = {
  kind: 'material',
  name: 'Greater Spirit Grass',
  description:
    'A herb grown in qi-rich soil. Contains a moderate amount of qi that can be refined.',
  icon: greaterSpiritGrassIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  valueTier: 0.5,
};

export const infusedSpiritGrass: CraftingItem = {
  kind: 'material',
  name: 'Infused Spirit Grass',
  description: 'A herb grown in qi-rich soil. Contains great amounts of qi that can be refined.',
  icon: infusedSpiritGrassIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  valueTier: 0.5,
};

export const livingSpiritGrass: CraftingItem = {
  kind: 'material',
  name: 'Living Spirit Grass',
  description:
    'A dense-bladed grass with a faint inner luminescence visible when held up to light.',
  icon: livingSpiritGrassIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  valueTier: 0.5,
};

export const glisteningSpiritGrass: CraftingItem = {
  kind: 'material',
  name: 'Glistening Spirit Grass',
  description:
    'A bundle of spirit grass that bristles and shrinks upon touch. The dew which drips from the leaves flash reflections of what appear to be a world within.',
  icon: glisteningSpiritGrassIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'worldShaping',
  valueTier: 0.5,
};

export const spiritGrasses = [
  lesserSpiritGrass,
  greaterSpiritGrass,
  infusedSpiritGrass,
  livingSpiritGrass,
  glisteningSpiritGrass,
];
