import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/failedLegacyKey.png';
import iconS from '../../../assets/item/trophy/legacyKey.png';

export const sublimeTutorialBasic: TreasureItem = {
  kind: 'treasure',
  name: 'Proof of knowledge',
  description: 'A failed attempt to prove your mastery of the sublime crafting techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const sublimeTutorialPerfect: TreasureItem = {
  kind: 'treasure',
  name: 'Proof of practise',
  description: 'A failed attempt to prove your mastery of the sublime crafting techniques.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const sublimeTutorialSublime: TreasureItem = {
  kind: 'treasure',
  name: 'Proof of mastery',
  description: 'A proof of your mastery of the sublime crafting techniques.',
  icon: iconS,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const sublimeTutorialItems = [
  sublimeTutorialBasic,
  sublimeTutorialPerfect,
  sublimeTutorialSublime,
];
