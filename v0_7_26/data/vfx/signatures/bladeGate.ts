import { bladeGateAction } from '../actions/blade-gate';
import { weaponVfx } from '../techniques/weapon';
import { signatureProfile } from './profile';

export const bladeGateVfx = signatureProfile('blade-gate', weaponVfx, bladeGateAction, 'signature');
