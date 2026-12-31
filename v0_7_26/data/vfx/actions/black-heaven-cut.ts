import type { VfxAction } from '../../../types/vfx';
import { moonBeam } from '../materials/celestial-beams';
import { heavenBlackSprite } from '../sprites/heaven-black';

export const blackHeavenCutVfx: VfxAction = {
  name: 'Black Heaven Cut',
  lighting: { colour: '#c9def0' },
  delivery: 'beam',
  charge: 0.1,
  travel: 0.12,
  hold: 0.45,
  duration: 1.85,
  count: 7,
  width: 12,
  strength: 0.5,
  size: 84,
  impactSize: 84,
  material: moonBeam,
  sequence: { kind: 'celestial-beam', beamStyle: 'moon' },
  impact: heavenBlackSprite,
  formation: 0.14,
};
