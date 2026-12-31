import { signatureHarmonic } from '../sprites/signature-harmonic';
import { signatureEcliptic } from '../sprites/signature-ecliptic';
import { signatureProfile } from './profile';
import { celestialVfx } from '../techniques/celestial';
import { eclipseBeamVfx } from '../actions/eclipse-beam';
import { harmonicBeamVfx } from '../actions/harmonic-beam';

export const eclipticAnnihilationVfx = signatureProfile(
  'ecliptic-annihilation',
  celestialVfx,
  {
    ...eclipseBeamVfx,
    name: 'Ecliptic convergence',
    charge: 0.34,
    travel: 0.19,
    hold: 0.38,
    duration: 1.15,
    count: 1,
    width: 38,
    size: 42,
    impactSize: 84,
    formation: 0.55,

    impact: signatureEcliptic,
    punch: { launchPower: 4, recoil: 1.05 },
  },
  'signature',
);
export const harmonicAnnihilationVfx = signatureProfile(
  'harmonic-annihilation',
  celestialVfx,
  {
    ...harmonicBeamVfx,
    name: 'Harmonic convergence',
    charge: 0.3,
    travel: 0.2,
    hold: 0.42,
    duration: 1.12,
    count: 1,
    width: 34,
    size: 40,
    impactSize: 80,
    formation: 0,

    impact: signatureHarmonic,
    punch: { launchPower: 3.5, recoil: 1 },
  },
  'signature',
);
