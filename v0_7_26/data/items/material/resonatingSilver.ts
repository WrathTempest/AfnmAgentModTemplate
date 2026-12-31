import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/resonatingSilver.png';

export const resonatingSilver: CraftingItem = {
  kind: 'material',
  name: 'Resonating Silver',
  description:
    'This ore is normally dull, but when qi is passed through it its surface lights with a captivating resonance. Often used to craft the delicate needles needed to open a cultivators meridians during the Meridian Opening breakthrough.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  valueTier: 4,
};
