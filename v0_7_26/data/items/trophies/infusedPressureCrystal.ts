import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/infusedPressureCrystal.png';

export const infusedPressureCrystal: TrophyItem = {
  kind: 'trophy',
  hint: 'Delve deep into the Shugou Chasm.',
  name: 'Infused Pressure Crystal',
  description:
    'An chunk of crystal that has been heavily infused with qi under extreme pressures. Gained from the depths of the Shugou Chasm.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  achievementID: 'ACH_INFUSED_PRESSURE_CRYSTAL',
};
