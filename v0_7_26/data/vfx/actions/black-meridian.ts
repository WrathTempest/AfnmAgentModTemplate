import type { VfxAction } from '../../../types/vfx';
import { blackRay } from '../materials/black-ray';
import { heavenBlackSprite } from '../sprites/heaven-black';

export const blackMeridianVfx: VfxAction = {
  name: 'Black Meridian',
  delivery: 'drain',
  purpose: 'leech',
  charge: 0.1,
  travel: 0.18,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 10,
  strength: 0.5,
  size: 73,
  impactSize: 73,
  trail: blackRay,
  impact: heavenBlackSprite,
  formation: 0.08,
};
