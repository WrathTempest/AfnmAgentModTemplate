import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import { buffSounds, healSounds } from './support';
import aquaSliceWhoosh01Asset from '../../../assets/soundEffect/combat/palettes/water/aqua-slice-whoosh-01.ogg';
import aquaSliceWhoosh01TailAsset from '../../../assets/soundEffect/combat/palettes/water/aqua-slice-whoosh-01-tail.ogg';
import aquaSliceGreater01Asset from '../../../assets/soundEffect/combat/palettes/water/aqua-slice-greater-01.ogg';
import aquaSliceGreater01TailAsset from '../../../assets/soundEffect/combat/palettes/water/aqua-slice-greater-01-tail.ogg';

export const waterAudio: CombatSoundPalette = {
  name: 'water',
  contact: schoolHits.cloud,
  release: [],
  impact: [
    {
      name: 'water-aqua-slice-whoosh-01',
      file: aquaSliceWhoosh01Asset,
      volume: 0.43,
      onset: 0.032,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: aquaSliceWhoosh01TailAsset,
        delay: 0.352,
      },
    },
    {
      name: 'water-aqua-slice-greater-01',
      file: aquaSliceGreater01Asset,
      volume: 0.43,
      onset: 0.032,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: aquaSliceGreater01TailAsset,
        delay: 0.632,
      },
    },
  ],
  support: buffSounds,
  restore: healSounds,
};
