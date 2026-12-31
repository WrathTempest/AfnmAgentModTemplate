import { TreasureItem } from '../../types/item';

export const unknownItem: TreasureItem = {
  kind: 'treasure',
  name: 'Unknown Item',
  description: 'Item not found.',
  icon: 'none',
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  valueTier: 0,
};
