import { MiscItem } from '../../../types';

import detectorIcon from '../../../assets/item/misc/veinFindingBellIcon.png';

export const veinFindingBell: MiscItem = {
  kind: 'misc',
  name: 'Vein-Finding Bell',
  description:
    'A copper clapper hangs inside a cage of thin jade ribs. When you turn the bell, the clapper taps against the ribs facing the strongest mineral resonance. Carry it in your inventory to detect nearby ore veins in mines.',
  icon: detectorIcon,
  realm: 'meridianOpening',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
};
