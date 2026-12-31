import type { VfxAction } from '../../../types/vfx';
import { eclipseBeam } from '../materials/celestial-beams';
import { signatureEcliptic } from '../sprites/signature-ecliptic';

export const eclipseBeamVfx: VfxAction = {
  name: 'Eclipse corona',
  delivery: 'beam',
  lighting: { colour: '#e4dfcf' },
  material: eclipseBeam,
  impact: signatureEcliptic,
  charge: 0.24,
  travel: 0.22,
  hold: 0.42,
  duration: 1.12,
  count: 1,
  width: 32,
  size: 72,
  impactSize: 84,
  sequence: { kind: 'celestial-beam', beamStyle: 'eclipse' },
  punch: { launchPower: 4, recoil: 1.05 },
};
