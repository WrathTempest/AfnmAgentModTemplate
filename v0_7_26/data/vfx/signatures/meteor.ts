import { signatureMeteor } from '../sprites/signature-meteor';
import { signatureProfile } from './profile';
import { celestialVfx } from '../techniques/celestial';
import { whiteHeavenRayVfx } from '../actions/white-heaven-ray';
import { celestialMeteor } from '../sprites/celestial-meteor';
import { signatureHarmonic } from '../sprites/signature-harmonic';
import { whiteRay } from '../materials/white-ray';

export const meteorVfx = signatureProfile(
  'celestial-meteor',
  celestialVfx,
  {
    ...whiteHeavenRayVfx,
    name: 'Meteor descent',
    delivery: 'arc-volley',
    material: celestialMeteor,
    lighting: { colour: '#ffdf9c', intensity: 1.4 },
    trail: whiteRay,
    charge: 0,
    travel: 0.45,
    hold: 0.95,
    duration: 1.5,
    count: 1,
    size: { base: 39, perStrength: 14 },
    impactSize: { base: 95, perStrength: 27.5 },
    sequence: {
      kind: 'meteor',
      sprite: celestialMeteor,
      secondary: signatureHarmonic,
      colour: '#ffd585',
    },
    origins: { resource: 'Meteor', launch: true },

    impact: signatureMeteor,
    punch: { launchPower: 3.2, recoil: 1.7, impactDuration: 0.72, impactLimit: 122.5 },
  },
  'signature',
);
