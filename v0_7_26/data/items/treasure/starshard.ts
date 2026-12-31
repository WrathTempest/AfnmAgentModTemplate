import { TreasureItem } from '../../../types';

import icon from '../../../assets/item/treasure/starshard.png';

export const starshard: TreasureItem = {
  kind: 'treasure',
  name: 'Starshard',
  description:
    'A small fragment of a fallen star. Though it contains little power or utility of its own, its value to a collector or a scholar is immeasurable.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  valueTier: 2,
};

export const starsplinter: TreasureItem = {
  kind: 'treasure',
  name: 'Starsplinter',
  description:
    'A small fragment of a fallen star. Though it contains little power or utility of its own, its value to a collector or a scholar is immeasurable.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  valueTier: 2,
};
