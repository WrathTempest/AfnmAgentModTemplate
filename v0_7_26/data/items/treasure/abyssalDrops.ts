import { TreasureItem } from '../../../types/item';

import abyssalBoneIcon from '../../../assets/item/material/abyssalBone.png';
import abyssalScaleIcon from '../../../assets/item/material/abyssalScale.png';
import abyssalHideIcon from '../../../assets/item/material/abyssalHide.png';

export const abyssalBone: TreasureItem = {
  kind: 'treasure',
  name: 'Abyssal Bone',
  description:
    "A bone compressed by the crushing void of the chasm's deepest reaches. Dark veins of crystallized qi run through it, hard enough to turn a blade. It weighs far more than it should.",
  icon: abyssalBoneIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const abyssalScale: TreasureItem = {
  kind: 'treasure',
  name: 'Abyssal Scale',
  description:
    'A scale from a spirit beast adapted to the crushing void of the deepest chasm. The surface has been ground smooth under immense pressure, each edge razor-sharp where the qi has crystallized along the grain.',
  icon: abyssalScaleIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const abyssalHide: TreasureItem = {
  kind: 'treasure',
  name: 'Abyssal Hide',
  description:
    'A sheet of hide drawn from a beast at the deepest reaches of the chasm. The qi has saturated it so thoroughly that it no longer feels like skin. Cold to the touch, rigid, and faintly iridescent under light.',
  icon: abyssalHideIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const abyssalDrops = [abyssalBone, abyssalScale, abyssalHide];
