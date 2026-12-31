import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/talisman/vowOfBlood.png';

export const acknowledgementOfBlood: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the Crimsontide Sovereign whilst wearing a Vow of Blood talisman.',
  name: 'Acknowledgement of Blood',
  description:
    'An acknowledgement of your dedication to the Blood arts, taken from a beast infused with that art.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_ACKNOWLEDGEMENT_OF_BLOOD',
};
