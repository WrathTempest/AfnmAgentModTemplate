import { CraftingItem } from '../../../types/item';
import icon from '../../../assets/item/material/mysticalEcho.png';

export const mysticalEcho: CraftingItem = {
  kind: 'material',
  name: 'Mystical Echo',
  description:
    "An echo of the power of a Mystical Region, contained within the fragment of a soul. The existence of these echoes within the spirits that inhabit the valley around Lu Bu Lin's tomb proves that the Mystical Regions do bleed out into the material world, yet all attempts to find where such leakage happens have been for naught.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 3,
};

export const mysticalWisp: CraftingItem = {
  kind: 'material',
  name: 'Mystical Wisp',
  description:
    'An amalgamation of a multitude of echoes that have leaked from the Mystical Regions. Intense study has been conducted on these wisps in an attempt to understand their nature, and how they relate to the inheritance of the Lin family. As of yet, all that can be said is they exhibit an echo of living qi, as if they are the fragments of a long-broken soul.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  valueTier: 3,
};

export const mysticalFragment: CraftingItem = {
  kind: 'material',
  name: 'Mystical Fragment',
  description:
    'A dense clumping of living qi that shifts and twists between forms that has been recovered from the Mystical Regions. Condensed from dozens of lesser wisps, the mystical secretions have taken on a more solid form. Theories abound on what these secretions actually are, with some claiming they are the crystallized remnants of the soul of the Lin emperor, while others claim they are the crystallized remnants of the soul of the world itself.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  valueTier: 3,
};
