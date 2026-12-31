import { BreakthroughItem } from '../../../types/item';

import crystalIcon from '../../../assets/item/material/resonantCrystalFragment.png';
import shardIcon from '../../../assets/item/material/pillarRemnantDantian.png';

export const pillarFormationCrystal: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Pillar Formation Crystal',
  description:
    'A crystalline structure infused with concentrated foundation qi. Used during the Pillar Creation breakthrough to establish the fundamental pillars that support advanced cultivation.',
  icon: crystalIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const pillarFormationShard: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Pillar Formation Shard',
  description:
    'A shard of pure foundation essence, radiating with pillar-stabilizing energy. Essential for creating the most stable and powerful pillars during the Pillar Creation breakthrough.',
  icon: shardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const pillarCreationBreakthrough = [pillarFormationCrystal, pillarFormationShard];
