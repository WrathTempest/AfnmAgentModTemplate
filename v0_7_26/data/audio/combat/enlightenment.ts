import type { CombatSoundPalette } from '../../../types/combatAudio';
import cuttingSpiral03Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/cutting-spiral-03.ogg';
import cuttingSpiral03TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/cutting-spiral-03-tail.ogg';
import doomedImpact05Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-05.ogg';
import doomedImpact05TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-05-tail.ogg';
import doomedImpact07Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-07.ogg';
import doomedImpact07TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-07-tail.ogg';
import doomedImpact08Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-08.ogg';
import doomedImpact08TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-08-tail.ogg';
import doomedImpact12Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-12.ogg';
import doomedImpact12TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/doomed-impact-12-tail.ogg';
import energyRush01Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/energy-rush-01.ogg';
import energyRush01TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/energy-rush-01-tail.ogg';
import breezeOfTheAncientsSupport01Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/breeze-of-the-ancients-support-01.ogg';
import breezeOfTheAncientsSupport01TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/breeze-of-the-ancients-support-01-tail.ogg';
import breezeOfTheAncientsRestore08Asset from '../../../assets/soundEffect/combat/palettes/enlightenment/breeze-of-the-ancients-restore-08.ogg';
import breezeOfTheAncientsRestore08TailAsset from '../../../assets/soundEffect/combat/palettes/enlightenment/breeze-of-the-ancients-restore-08-tail.ogg';

export const enlightenmentAudio: CombatSoundPalette = {
  name: 'enlightenment',
  release: [],
  impact: [
    {
      name: 'enlightenment-cutting-spiral-03',
      file: cuttingSpiral03Asset,
      volume: 0.51,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: cuttingSpiral03TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'enlightenment-doomed-impact-05',
      file: doomedImpact05Asset,
      volume: 0.459,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact05TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'enlightenment-doomed-impact-07',
      file: doomedImpact07Asset,
      volume: 0.591,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact07TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'enlightenment-doomed-impact-08',
      file: doomedImpact08Asset,
      volume: 0.468,
      onset: 0.124,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact08TailAsset,
        delay: 0.444,
      },
    },
    {
      name: 'enlightenment-doomed-impact-12',
      file: doomedImpact12Asset,
      volume: 0.539,
      onset: 0.028,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: doomedImpact12TailAsset,
        delay: 0.628,
      },
    },
    {
      name: 'enlightenment-energy-rush-01',
      file: energyRush01Asset,
      volume: 0.345,
      onset: 0.0,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: energyRush01TailAsset,
        delay: 0.6,
      },
    },
  ],
  support: [
    {
      name: 'enlightenment-breeze-of-the-ancients-support-01',
      file: breezeOfTheAncientsSupport01Asset,
      volume: 0.164,
      onset: 0.004,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: breezeOfTheAncientsSupport01TailAsset,
        delay: 0.32,
      },
    },
  ],
  restore: [
    {
      name: 'enlightenment-breeze-of-the-ancients-restore-08',
      file: breezeOfTheAncientsRestore08Asset,
      volume: 0.179,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: breezeOfTheAncientsRestore08TailAsset,
        delay: 0.32,
      },
    },
  ],
};
