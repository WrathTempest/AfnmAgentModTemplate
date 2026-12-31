import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import { buffSounds } from './support';
import godstrikeImpact01Asset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-01.ogg';
import godstrikeImpact01TailAsset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-01-tail.ogg';
import godstrikeImpact02Asset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-02.ogg';
import godstrikeImpact02TailAsset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-02-tail.ogg';
import godstrikeImpact03Asset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-03.ogg';
import godstrikeImpact03TailAsset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-03-tail.ogg';
import godstrikeImpact04Asset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-04.ogg';
import godstrikeImpact04TailAsset from '../../../assets/soundEffect/combat/palettes/moon/godstrike-impact-04-tail.ogg';
import blastingDune07Asset from '../../../assets/soundEffect/combat/palettes/moon/blasting-dune-07.ogg';
import blastingDune07TailAsset from '../../../assets/soundEffect/combat/palettes/moon/blasting-dune-07-tail.ogg';
import celestialMendRestore01Asset from '../../../assets/soundEffect/combat/palettes/moon/celestial-mend-restore-01.ogg';
import celestialMendRestore01TailAsset from '../../../assets/soundEffect/combat/palettes/moon/celestial-mend-restore-01-tail.ogg';
import celestialMendRestore03Asset from '../../../assets/soundEffect/combat/palettes/moon/celestial-mend-restore-03.ogg';
import celestialMendRestore03TailAsset from '../../../assets/soundEffect/combat/palettes/moon/celestial-mend-restore-03-tail.ogg';

export const moonAudio: CombatSoundPalette = {
  name: 'moon',
  contact: schoolHits.celestial,
  release: [],
  impact: [
    {
      name: 'moon-godstrike-impact-01',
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
      name: 'moon-godstrike-impact-02',
      file: godstrikeImpact02Asset,
      volume: 0.467,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: godstrikeImpact02TailAsset,
        delay: 0.32,
      },
    },
    {
      name: 'moon-godstrike-impact-03',
      file: godstrikeImpact03Asset,
      volume: 0.527,
      onset: 0.004,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: godstrikeImpact03TailAsset,
        delay: 0.324,
      },
    },
    {
      name: 'moon-godstrike-impact-04',
      file: godstrikeImpact04Asset,
      volume: 0.86,
      onset: 0.004,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: godstrikeImpact04TailAsset,
        delay: 0.6,
      },
    },
    {
      name: 'moon-blasting-dune-07',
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
      name: 'moon-celestial-mend-restore-01',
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
      name: 'moon-celestial-mend-restore-03',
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
