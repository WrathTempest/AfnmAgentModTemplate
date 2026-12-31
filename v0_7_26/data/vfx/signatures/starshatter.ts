import { signatureStarshatter } from '../sprites/signature-starshatter';
import { signatureProfile } from './profile';
import { fusionCelestialFistVfx } from '../techniques/fusion-celestial-fist';
import { fusionCelestialFistSweepVfx } from '../actions/fusion-celestial-fist-sweep';
import { whiteRay } from '../materials/white-ray';
import { blackRay } from '../materials/black-ray';

export const starshatterVfx = signatureProfile('starshatter', fusionCelestialFistVfx, {
  ...fusionCelestialFistSweepVfx,
  name: 'starshatter',
  charge: 0.29,
  travel: 0.18,
  duration: 0.93,
  count: 1,
  size: 52,
  impactSize: 82,
  sequence: {
    kind: 'star',
    layers: [
      { sprite: whiteRay, resource: 'Sunlight' },
      { sprite: blackRay, resource: 'Moonlight' },
      { sprite: whiteRay, resource: 'Eternal Sunlight' },
      { sprite: blackRay, resource: 'Eternal Moonlight' },
    ],
  },

  impact: signatureStarshatter,
  punch: { launchPower: 4.2, recoil: 1.05 },
});
