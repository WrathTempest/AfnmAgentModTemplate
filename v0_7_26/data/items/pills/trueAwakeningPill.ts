import { realmToName, realmToTier } from '../../../types/realm';

import { BreakthroughItem } from '../../../types/item';
import icon from '../../../assets/item/pill/trueAwakeningPill.png';

export const trueAwakeningPill: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'True Awakening Pill',
  description: `A rare and expensive pill that lets a mundane mortal break through to the ${realmToName['bodyForging']} (${realmToTier['bodyForging']}) realm. Difficult to produce, but always in demand.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
  valueTier: 0,
};

export const sublimeTrueAwakeningPill: BreakthroughItem = {
  ...trueAwakeningPill,
  name: 'True Awakening Pill S',
  rarity: 'incandescent',
};
