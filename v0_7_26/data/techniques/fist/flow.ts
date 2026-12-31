import { Buff } from '../../../types/buff';

import icon from '../../../assets/techniques/fist/flow.png';
import overlayImage from '../../../assets/techniques/fist/flowOverlay.png';

export const flow: Buff = {
  name: 'Flow',
  icon: icon,
  type: 'fist',
  canStack: true,
  effectHint: 'Spent to activate certain Fist techniques',
  stats: undefined,
  stacks: 1,
  combatImage: {
    position: 'overlay',
    image: overlayImage,
    baseOpacity: 0.6,
    stacksOpacity: 0.05,
  },
  cantUpgrade: true,
};
