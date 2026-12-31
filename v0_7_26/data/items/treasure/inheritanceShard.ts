import { TreasureItem } from '../../../types';

import icon from '../../../assets/item/treasure/inheritanceShard.png';

export const inheritanceShard: TreasureItem = {
  kind: 'treasure',
  name: 'Inheritance Shard',
  description:
    'A shard of coalesced power from the unstable edges of a Mystical Region. Within are patterns of the energy that power that arcane place, and maybe if enough of them are brought together they could be used to unveil the purpose of the place.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 10,
  isCollectible: true,
};

export const inheritanceFragment: TreasureItem = {
  kind: 'treasure',
  name: 'Inheritance Fragment',
  description:
    'A fragment of coalesced power from the unstable edges of a Mystical Region. Within are patterns of the energy that power that arcane place, and maybe if enough of them are brought together they could be used to unveil the purpose of the place.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  valueTier: 10,
  isCollectible: true,
};

export const inheritanceChunk: TreasureItem = {
  kind: 'treasure',
  name: 'Inheritance Chunk',
  description:
    'A chunk of coalesced power from the unstable edges of a Mystical Region. Within are patterns of the energy that power that arcane place, and maybe if enough of them are brought together they could be used to unveil the purpose of the place.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 10,
  isCollectible: true,
};
