import type { CombatSoundPalette } from '../../../types/combatAudio';
import { blossomHit } from './hit';
import { buffSounds, healSounds } from './support';
import blossomAttack from '../../../assets/soundEffect/combat/BlossomAttack.ogg';

export const blossomAudio: CombatSoundPalette = {
  name: 'blossom',
  procAttackGain: 1,
  contact: blossomHit,
  release: [],
  impact: [
    {
      name: 'blossom-attack',
      file: blossomAttack,
      volume: 0.45,
      onset: 0.094,
      timing: 'emission',
    },
  ],
  support: buffSounds,
  restore: healSounds,
};
