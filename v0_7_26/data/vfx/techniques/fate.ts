import { fateAudio } from '../../audio/combat/fate';
import { fateIdentity } from '../identities/fate';
import type { TechniqueVfx } from '../../../types/vfx';
import { boundBurdenVfx } from '../actions/bound-burden';
import { frayingThreadVfx } from '../actions/fraying-thread';
import { cutThreadVfx } from '../actions/cut-thread';
import { threadsOfShelterVfx } from '../actions/threads-of-shelter';

export const fateVfx: TechniqueVfx = {
  audio: fateAudio,
  mappings: [
    { type: 'none', noneType: 'Omen' },
    { type: 'none', noneType: 'Fate' },
  ],
  name: 'fate',
  identity: fateIdentity,
  attack: [
    { ...boundBurdenVfx, strength: 0 },
    { ...frayingThreadVfx, strength: 0.5 },
    { ...cutThreadVfx, strength: 1 },
  ],
  support: [threadsOfShelterVfx],
};
