import { signatureProfile } from '../signatures/profile';
import { celestialVfx } from './celestial';
import { eclipseBeamVfx } from '../actions/eclipse-beam';

export const eclipseVfx = signatureProfile('eclipse', celestialVfx, eclipseBeamVfx);
