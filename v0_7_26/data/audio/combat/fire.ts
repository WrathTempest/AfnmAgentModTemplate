import type { CombatSoundPalette } from '../../../types/combatAudio';
import { buffSounds, healSounds } from './support';
import hellfireball01Asset from '../../../assets/soundEffect/combat/palettes/fire/hellfireball-01.ogg';
import hellfireball01TailAsset from '../../../assets/soundEffect/combat/palettes/fire/hellfireball-01-tail.ogg';
import hellfireball02Asset from '../../../assets/soundEffect/combat/palettes/fire/hellfireball-02.ogg';
import hellfireball02TailAsset from '../../../assets/soundEffect/combat/palettes/fire/hellfireball-02-tail.ogg';
import hellfireball03Asset from '../../../assets/soundEffect/combat/palettes/fire/hellfireball-03.ogg';
import hellfireball03TailAsset from '../../../assets/soundEffect/combat/palettes/fire/hellfireball-03-tail.ogg';

export const fireAudio: CombatSoundPalette = {
  name: 'fire',
  release: [],
  impact: [
    {
      name: 'fire-hellfireball-01',
      file: hellfireball01Asset,
      volume: 0.533,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: hellfireball01TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'fire-hellfireball-02',
      file: hellfireball02Asset,
      volume: 0.564,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: hellfireball02TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'fire-hellfireball-03',
      file: hellfireball03Asset,
      volume: 0.537,
      onset: 0.028,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: hellfireball03TailAsset,
        delay: 0.628,
      },
    },
  ],
  support: buffSounds,
  restore: healSounds,
};
