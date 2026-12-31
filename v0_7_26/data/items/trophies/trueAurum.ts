import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/trueAurum.png';

export const trueAurum: TrophyItem = {
  kind: 'trophy',
  hint: 'Harvest 16 Pearl Roses at the same time.',
  name: 'True Aurum',
  description:
    'A crystallized shard of golden aurum, spontaneously formed when sixteen Pearl Roses reach maturity at once. The concentrated essence pulses with the energy of perfectly synchronized growth.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_TRUE_AURUM',
};
