import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/trueWeaponAdherent.png';

export const trueWeaponAdherent: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the echo of Te Jinshu whilst proving your true weapon mastery.',
  name: 'True Weapon Adherent',
  description: 'Proof that you have bested the echo of Te Jinshu in the style that he founded.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  achievementID: 'ACH_TRUE_WEAPON_ADHERENT',
};
