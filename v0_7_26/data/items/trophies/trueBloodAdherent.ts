import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/trueBloodAdherent.png';

export const trueBloodAdherent: TrophyItem = {
  kind: 'trophy',
  hint: 'Defeat the echo of Ru Gong whilst proving your true blood mastery.',
  name: 'True Blood Adherent',
  description: 'Proof that you have bested the echo of Ru Gong in the style that he founded.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  achievementID: 'ACH_TRUE_BLOOD_ADHERENT',
};
