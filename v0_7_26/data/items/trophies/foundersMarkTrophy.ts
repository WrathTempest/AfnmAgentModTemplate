import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/foundersMark.png';

export const foundersMarkTrophy: TrophyItem = {
  kind: 'trophy',
  hint: "Pass the test in the Founder's Mark.",
  name: "Founder's Mark",
  description:
    'A mark of the favour of the founder, gained for besting the stronger echo in the Mark on Fourth Mountain.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_FOUNDERS_MARK',
};
