import { CraftingItem } from '../../../types';
import ashenSunrootIconAsset from '../../../assets/item/material/AshenSunroot.png';
import ninefoldPheonixBloomAsset from '../../../assets/item/material/ninefoldPhoenixBloom.png';
import cinderveilMossIconAsset from '../../../assets/item/material/CinderveilMoss.png';

export const ashenSunroot: CraftingItem = {
  kind: 'material',
  name: 'Ashen Sunroot',
  description:
    'A gnarled black root veined with threads of molten gold. Only grows when rooted in the ashes brimming with yang qi. Though its exterior is cold and charred, the root conceals a furnace of immense spiritual heat that never extinguishes.',
  icon: ashenSunrootIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const ninefoldPhoenixBloom: CraftingItem = {
  kind: 'material',
  name: 'Ninefold Phoenix Bloom',
  description:
    "A rare golden flower said to blossom only after nine cycles of fire have baptised the bud. Each cycle demands a unique flame and an increased intensity. The flames are consumed by the bud and that results in the flower blooming with each of it's nine petals burning in separate colors.",
  icon: ninefoldPheonixBloomAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const cinderveilMoss: CraftingItem = {
  kind: 'material',
  name: 'Cinderveil Moss',
  description:
    'A strange silvery black moss that grows on the fringes of yang dense herb fields. Only through the burning energies does the moss propogate, as without it it wilts and slowly turns into a moss indistinguishable from the mortal variety.',
  icon: cinderveilMossIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const taiKongHerbs = [ashenSunroot, ninefoldPhoenixBloom, cinderveilMoss];
