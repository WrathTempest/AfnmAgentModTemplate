import type { VfxAction } from '../../../types/vfx';
import { sunBeam } from '../materials/celestial-beams';
import { heavenWhiteSprite } from '../sprites/heaven-white';

export const whiteHeavenRayVfx: VfxAction = {
  name: 'White Heaven Ray',
  lighting: { colour: '#fff0bf' },
  delivery: 'beam',
  charge: 0.1,
  travel: 0.18,
  hold: 0.35,
  duration: 1.25,
  count: 3,
  width: 22,
  strength: 0.5,
  size: 74,
  impactSize: 74,
  material: sunBeam,
  sequence: { kind: 'celestial-beam', beamStyle: 'sun' },
  impact: heavenWhiteSprite,
  formation: 0.08,
};
