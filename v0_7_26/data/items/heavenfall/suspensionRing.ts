import type { TreasureItem } from '../../../types/item';
import icon from '../../../assets/item/heavenfall/suspensionRing.png';

export const suspensionRing: TreasureItem = {
  kind: 'treasure',
  name: 'Suspension Ring',
  description: 'A small copper ring with channels cut around its inner edge. Three evenly spaced sockets hold the levitation glyphs.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
