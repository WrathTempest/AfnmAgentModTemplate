import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/talisman/vowOfCelestial.png';

export const acknowledgementOfCelestial: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the Eclipse Lord whilst wearing a Vow of Celestial talisman.',
  name: 'Acknowledgement of Celestial',
  description:
    'An acknowledgement of your dedication to the Celestial arts, taken from a beast infused with that art.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_ACKNOWLEDGEMENT_OF_CELESTIAL',
};
