import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import { buffSounds, healSounds } from './support';
import icyFractals01Asset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-01.ogg';
import icyFractals01TailAsset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-01-tail.ogg';
import icyFractals10Asset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-10.ogg';
import icyFractals10TailAsset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-10-tail.ogg';
import icyFractalsGreater01Asset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-greater-01.ogg';
import icyFractalsGreater01TailAsset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-greater-01-tail.ogg';
import icyFractalsGreater10Asset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-greater-10.ogg';
import icyFractalsGreater10TailAsset from '../../../assets/soundEffect/combat/palettes/frost/icy-fractals-greater-10-tail.ogg';

export const frostAudio: CombatSoundPalette = {
  name: 'frost',
  contact: schoolHits.cloud,
  release: [],
  impact: [
    {
      name: 'frost-icy-fractals-01',
      file: icyFractals01Asset,
      volume: 0.484,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: icyFractals01TailAsset,
        delay: 0.32,
      },
    },
    {
      name: 'frost-icy-fractals-10',
      file: icyFractals10Asset,
      volume: 0.588,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: icyFractals10TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'frost-icy-fractals-greater-01',
      file: icyFractalsGreater01Asset,
      volume: 0.468,
      onset: 0.0,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: icyFractalsGreater01TailAsset,
        delay: 0.6,
      },
    },
    {
      name: 'frost-icy-fractals-greater-10',
      file: icyFractalsGreater10Asset,
      volume: 0.527,
      onset: 0.024,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: icyFractalsGreater10TailAsset,
        delay: 0.624,
      },
    },
  ],
  support: buffSounds,
  restore: healSounds,
};
