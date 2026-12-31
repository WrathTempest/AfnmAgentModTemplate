import { TreasureItem } from '../../../types/item';

import iconBasic from '../../../assets/item/flame/fallenSoulflame.png';
import iconPerfect from '../../../assets/item/flame/bifangFlame.png';
import iconSublime from '../../../assets/item/flame/stellarFlame.png';

export const furnaceTrainingBasic: TreasureItem = {
  kind: 'treasure',
  name: 'Ember of Practice',
  description:
    'A faint wisp of spiritual fire. The furnace accepts your effort but not your skill.',
  icon: iconBasic,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const furnaceTrainingPerfect: TreasureItem = {
  kind: 'treasure',
  name: 'Flame of Refinement',
  description: 'Steady and bright. The furnace recognizes a craftsman of considerable ability.',
  icon: iconPerfect,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const furnaceTrainingSublime: TreasureItem = {
  kind: 'treasure',
  name: 'Incandescent Heart',
  description: 'Radiant beyond measure. The furnace blazes in acknowledgment of true mastery.',
  icon: iconSublime,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const furnaceTrainingItems = [
  furnaceTrainingBasic,
  furnaceTrainingPerfect,
  furnaceTrainingSublime,
];
