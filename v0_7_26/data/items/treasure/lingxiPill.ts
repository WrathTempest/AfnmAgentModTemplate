import { TreasureItem } from '../../../types/item';

import failedIcon from '../../../assets/item/pill/lingxiPillBroken.png';
import plusIcon from '../../../assets/item/pill/lingxiPillPlus.png';

export const lingxiPillBroken: TreasureItem = {
  kind: 'treasure',
  name: 'Lingxi Experimental Pill (Failed)',
  description:
    "A pill created by Lingxi's experimental recipe. It has not been perfectly fused, and seems to hold little to no power.",
  icon: failedIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'any',
};

export const lingxiPillPlus: TreasureItem = {
  kind: 'treasure',
  name: 'Lingxi Experimental Pill (Fused)',
  description:
    "A pill created by Lingxi's experimental recipe. Though it has been perfectly fused, the qi within is bound too tightly to be released once consumed, making it useless as a pill.",
  icon: plusIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'any',
};

export const lingxiPills = [lingxiPillBroken, lingxiPillPlus];
