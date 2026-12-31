import { TrophyItem } from '../../../types/item';
import iconAsset from '../../../assets/item/trophy/LoneConqueror.png';

export const loneConqueror: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat a fierce foe within an expedition after having entered alone.',
  name: 'Lone Conqueror',
  description:
    "A fragment recovered from an expedition. Present, yet ethereal, you can sense a strange energy emanating from it. It's as if it is both exactly what you are looking for as well as a deadly poison.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  achievementID: 'ACH_LONE_CONQUEROR',
};
