import { TreasureItem } from '../../../types/item';

import icon from '../../../assets/item/treasure/failedLegacyKey.png';

export const failedLegacyKey: TreasureItem = {
  kind: 'treasure',
  name: 'Failed Legacy Key',
  description:
    "A failed attempt to craft a key to open the legacy deep within Forgelord's workshop.",
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
};
