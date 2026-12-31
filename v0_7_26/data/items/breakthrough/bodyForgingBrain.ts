import { BreakthroughItem, TreasureItem } from '../../../types/item';

import remembranceIcon from '../../../assets/item/breakthrough/remembranceOfPower.png';
import whispIcon from '../../../assets/item/breakthrough/whispOfPower.png';

export const whispOfPower: TreasureItem = {
  kind: 'treasure',
  name: 'Wisp of Power',
  description:
    'Qi taken from the restless remains of an ancestor gathers in a faintly glowing wisp. It can be refined into a denser soul remnant.',
  icon: whispIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
};

export const remembranceOfPower: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Remembrance of Power',
  description:
    'Reclaimed memories of powerful cultivators are fused within this dense cluster of qi. Patches of light shift beneath its surface.',
  icon: remembranceIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const bodyForgingBrain = [remembranceOfPower];
