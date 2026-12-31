import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import { healSounds } from './support';
import blastingDune01Asset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-01.ogg';
import blastingDune01TailAsset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-01-tail.ogg';
import blastingDune02Asset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-02.ogg';
import blastingDune02TailAsset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-02-tail.ogg';
import blastingDune04Asset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-04.ogg';
import blastingDune04TailAsset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-04-tail.ogg';
import monolithCrush05Asset from '../../../assets/soundEffect/combat/palettes/fist/monolith-crush-05.ogg';
import monolithCrush05TailAsset from '../../../assets/soundEffect/combat/palettes/fist/monolith-crush-05-tail.ogg';
import blastingDune06Asset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-06.ogg';
import blastingDune06TailAsset from '../../../assets/soundEffect/combat/palettes/fist/blasting-dune-06-tail.ogg';
import godstrikeImpact03Asset from '../../../assets/soundEffect/combat/palettes/fist/godstrike-impact-03.ogg';
import godstrikeImpact03TailAsset from '../../../assets/soundEffect/combat/palettes/fist/godstrike-impact-03-tail.ogg';
import cometCrash01Asset from '../../../assets/soundEffect/combat/palettes/fist/comet-crash-01.ogg';
import cometCrash01TailAsset from '../../../assets/soundEffect/combat/palettes/fist/comet-crash-01-tail.ogg';
import oblivionSlam02Asset from '../../../assets/soundEffect/combat/palettes/fist/oblivion-slam-02.ogg';
import oblivionSlam02TailAsset from '../../../assets/soundEffect/combat/palettes/fist/oblivion-slam-02-tail.ogg';
import godstrikeEmpowerment03Asset from '../../../assets/soundEffect/combat/palettes/fist/godstrike-empowerment-03.ogg';
import godstrikeEmpowerment03TailAsset from '../../../assets/soundEffect/combat/palettes/fist/godstrike-empowerment-03-tail.ogg';

export const fistAudio: CombatSoundPalette = {
  name: 'fist',
  contact: schoolHits.fist,
  release: [],
  impact: [
    {
      name: 'fist-blasting-dune-01',
      file: blastingDune01Asset,
      volume: 0.412,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune01TailAsset,
        delay: 0.284,
      },
    },
    {
      name: 'fist-blasting-dune-02',
      file: blastingDune02Asset,
      volume: 0.449,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune02TailAsset,
        delay: 0.288,
      },
    },
    {
      name: 'fist-blasting-dune-04',
      file: blastingDune04Asset,
      volume: 0.429,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune04TailAsset,
        delay: 0.284,
      },
    },
    {
      name: 'fist-monolith-crush-05',
      file: monolithCrush05Asset,
      volume: 0.521,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: monolithCrush05TailAsset,
        delay: 0.288,
      },
    },
    {
      name: 'fist-blasting-dune-06',
      file: blastingDune06Asset,
      volume: 0.467,
      onset: 0.028,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: blastingDune06TailAsset,
        delay: 0.628,
      },
    },
    {
      name: 'fist-godstrike-impact-03',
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
      name: 'fist-comet-crash-01',
      file: cometCrash01Asset,
      volume: 0.558,
      onset: 0.028,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: cometCrash01TailAsset,
        delay: 0.628,
      },
    },
    {
      name: 'fist-oblivion-slam-02',
      file: oblivionSlam02Asset,
      volume: 0.575,
      onset: 0.028,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: oblivionSlam02TailAsset,
        delay: 0.628,
      },
    },
  ],
  support: [
    {
      name: 'fist-godstrike-empowerment-03',
      file: godstrikeEmpowerment03Asset,
      volume: 0.527,
      onset: 0.004,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: godstrikeEmpowerment03TailAsset,
        delay: 0.264,
      },
    },
  ],
  restore: healSounds,
};
