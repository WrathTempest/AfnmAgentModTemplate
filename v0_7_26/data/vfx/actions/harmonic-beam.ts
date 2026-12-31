import type { VfxAction } from '../../../types/vfx';
import { harmonicBeam } from '../materials/celestial-beams';
import { signatureHarmonic } from '../sprites/signature-harmonic';

export const harmonicBeamVfx: VfxAction = {
  name: 'Harmonic weave',
  delivery: 'beam',
  lighting: { colour: '#e6ebef' },
  material: harmonicBeam,
  impact: signatureHarmonic,
  charge: 0.16,
  travel: 0.2,
  hold: 0.48,
  duration: 1.12,
  count: 1,
  width: 28,
  size: 64,
  impactSize: 80,
  sequence: { kind: 'celestial-beam', beamStyle: 'harmonic' },
  punch: { launchPower: 3.5, recoil: 1 },
};
