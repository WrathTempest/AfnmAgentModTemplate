import { CraftingItem } from '../../../types/item';

import remembranceOfBlossomIIcon from '../../../assets/item/material/remembranceOfBlossomI.png';
import remembranceOfFistIIcon from '../../../assets/item/material/remembranceOfFistI.png';

export const remembranceOfFistI: CraftingItem = {
  kind: 'material',
  name: 'Remembrance of Fist (I)',
  displayName: `Remembrance of Fist`,
  description: 'A fragment of the essence of a long deceased Fist cultivator.',
  icon: remembranceOfFistIIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  valueTier: 5,
};

export const remembranceOfBlossomI: CraftingItem = {
  kind: 'material',
  name: 'Remembrance of Blossom (I)',
  displayName: `Remembrance of Blossom`,
  description: 'A fragment of the essence of a long deceased Blossom cultivator.',
  icon: remembranceOfBlossomIIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  valueTier: 5,
};

export const remembrances = [remembranceOfFistI, remembranceOfBlossomI];
