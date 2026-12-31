import { signatureProfile } from '../signatures/profile';
import { celestialVfx } from './celestial';
import { harmonicBeamVfx } from '../actions/harmonic-beam';

export const harmonicVfx = signatureProfile('harmonic', celestialVfx, harmonicBeamVfx);
