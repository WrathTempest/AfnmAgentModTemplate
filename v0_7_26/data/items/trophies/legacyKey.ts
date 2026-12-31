import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/legacyKey.png';

export const legacyKey: TrophyItem = {
  kind: 'trophy',
  hint: "Open the legacy deep within Forgelord's workshop.",
  name: 'True Legacy Key',
  description: "A key perfectly crafted to open the legacy deep within Forgelord's workshop.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  achievementID: 'ACH_TRUE_LEGACY_KEY',
};
