import { weaponAudio } from '../../audio/combat/weapon';
import { weaponIdentity } from '../identities/weapon';
import type { TechniqueVfx } from '../../../types/vfx';
import { forgingSwordVfx } from '../actions/forging-sword';
import { brandingBladeVfx } from '../actions/branding-blade';
import { thousandBladeAssemblyVfx } from '../actions/thousand-blade-assembly';
import { forgedBastionArrayVfx } from '../actions/forged-bastion-array';

export const weaponVfx: TechniqueVfx = {
  audio: weaponAudio,
  mappings: [{ type: 'weapon' }],
  name: 'weapon',
  identity: weaponIdentity,
  attack: [
    { ...forgingSwordVfx, strength: 0 },
    { ...brandingBladeVfx, strength: 0.5 },
    { ...thousandBladeAssemblyVfx, strength: 1 },
  ],
  support: [forgedBastionArrayVfx],
};
