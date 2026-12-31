import type { VfxSprite } from '../../../types/vfx';
import { petalsSprite } from './petals';

export const razorAttackSprite: VfxSprite = {
  ...petalsSprite,
  name: 'razor-attack',
  visualScale: 0.8,
};
