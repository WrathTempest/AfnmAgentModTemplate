import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import { buffSounds } from './support';
import blastingDune03Asset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-03.ogg';
import blastingDune03TailAsset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-03-tail.ogg';
import blastingDune08Asset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-08.ogg';
import blastingDune08TailAsset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-08-tail.ogg';
import blastingDune12Asset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-12.ogg';
import blastingDune12TailAsset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-12-tail.ogg';
import godstrikeImpact01Asset from '../../../assets/soundEffect/combat/palettes/sun/godstrike-impact-01.ogg';
import godstrikeImpact01TailAsset from '../../../assets/soundEffect/combat/palettes/sun/godstrike-impact-01-tail.ogg';
import godstrikeImpact03Asset from '../../../assets/soundEffect/combat/palettes/sun/godstrike-impact-03.ogg';
import godstrikeImpact03TailAsset from '../../../assets/soundEffect/combat/palettes/sun/godstrike-impact-03-tail.ogg';
import blastingDune07Asset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-07.ogg';
import blastingDune07TailAsset from '../../../assets/soundEffect/combat/palettes/sun/blasting-dune-07-tail.ogg';
import celestialMendRestore01Asset from '../../../assets/soundEffect/combat/palettes/sun/celestial-mend-restore-01.ogg';
import celestialMendRestore01TailAsset from '../../../assets/soundEffect/combat/palettes/sun/celestial-mend-restore-01-tail.ogg';
import celestialMendRestore03Asset from '../../../assets/soundEffect/combat/palettes/sun/celestial-mend-restore-03.ogg';
import celestialMendRestore03TailAsset from '../../../assets/soundEffect/combat/palettes/sun/celestial-mend-restore-03-tail.ogg';

export const sunAudio: CombatSoundPalette = {
  name: 'sun',
  contact: schoolHits.celestial,
  release: [],
  impact: [
    {
      name: 'sun-blasting-dune-03',
      file: blastingDune03Asset,
      volume: 0.482,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune03TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'sun-blasting-dune-08',
      file: blastingDune08Asset,
      volume: 0.47,
      onset: 0.148,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune08TailAsset,
        delay: 0.468,
      },
    },
    {
      name: 'sun-blasting-dune-12',
      file: blastingDune12Asset,
      volume: 0.613,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune12TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'sun-godstrike-impact-01',
      file: godstrikeImpact01Asset,
      volume: 0.554,
      onset: 0.004,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: godstrikeImpact01TailAsset,
        delay: 0.324,
      },
    },
    {
      name: 'sun-godstrike-impact-03',
      file: godstrikeImpact03Asset,
      volume: 0.527,
      onset: 0.004,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: godstrikeImpact03TailAsset,
        delay: 0.604,
      },
    },
    {
      name: 'sun-blasting-dune-07',
      file: blastingDune07Asset,
      volume: 0.473,
      onset: 0.032,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: blastingDune07TailAsset,
        delay: 0.632,
      },
    },
  ],
  support: buffSounds,
  restore: [
    {
      name: 'sun-celestial-mend-restore-01',
      file: celestialMendRestore01Asset,
      volume: 0.204,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: celestialMendRestore01TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'sun-celestial-mend-restore-03',
      file: celestialMendRestore03Asset,
      volume: 0.25,
      onset: 0.004,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: celestialMendRestore03TailAsset,
        delay: 0.324,
      },
    },
  ],
};
