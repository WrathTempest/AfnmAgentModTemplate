import type { VfxAction } from '../../../types/vfx';
import { battleBloodFrenzySprite } from '../sprites/battle-blood-frenzy';
import { battleBloodFrenzySurgeSprite } from '../sprites/battle-blood-frenzy-surge';

export const battleBloodFrenzyVfx: VfxAction = {
  name: 'Blood Frenzy',
  delivery: 'impact',
  impact: battleBloodFrenzySprite,
  charge: 0,
  travel: 0,
  hold: 0.55,
  duration: 0.6,
  count: 1,
  width: 10,
  size: 58,
};

export const battleBloodFrenzySurgeVfx: VfxAction = {
  name: 'Blood Frenzy Surge',
  delivery: 'support',
  impact: battleBloodFrenzySurgeSprite,
  charge: 0,
  travel: 0,
  hold: 0.6,
  duration: 0.8,
  count: 1,
  width: 8,
  size: 42,
};
