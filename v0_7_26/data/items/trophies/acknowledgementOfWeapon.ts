import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/talisman/vowOfWeapon.png';

export const acknowledgementOfWeapon: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the Arsenal Dynamo whilst wearing a Vow of Weapon talisman.',
  name: 'Acknowledgement of Weapon',
  description:
    'An acknowledgement of your dedication to the Weapon arts, taken from a beast infused with that art.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_ACKNOWLEDGEMENT_OF_WEAPON',
};
