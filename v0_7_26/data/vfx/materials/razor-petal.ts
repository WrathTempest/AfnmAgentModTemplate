import type { VfxSprite } from '../../../types/vfx';
import { peachPetal } from './peach-petal';
import { linearMovement } from '../movement/linear';

export const razorPetal: VfxSprite = {
  ...peachPetal,
  name: 'razor-petal',
  movement: {
    ...linearMovement,
    ...peachPetal.movement,
    size: 22,
    sizePerStrength: 8,
    tumble: 0,
    countMultiplier: 1,
    minimumCount: 1,
  },
};
