import type { CombatSoundPalette } from '../../../types/combatAudio';
import phaseSpiral06Asset from '../../../assets/soundEffect/combat/palettes/illusion/phase-spiral-06.ogg';
import phaseSpiral06TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/phase-spiral-06-tail.ogg';
import phaseSpiral08Asset from '../../../assets/soundEffect/combat/palettes/illusion/phase-spiral-08.ogg';
import phaseSpiral08TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/phase-spiral-08-tail.ogg';
import energyRush04Asset from '../../../assets/soundEffect/combat/palettes/illusion/energy-rush-04.ogg';
import energyRush04TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/energy-rush-04-tail.ogg';
import doomedImpact06Asset from '../../../assets/soundEffect/combat/palettes/illusion/doomed-impact-06.ogg';
import doomedImpact06TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/doomed-impact-06-tail.ogg';
import doomedImpact10Asset from '../../../assets/soundEffect/combat/palettes/illusion/doomed-impact-10.ogg';
import doomedImpact10TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/doomed-impact-10-tail.ogg';
import phaseSpiral07Asset from '../../../assets/soundEffect/combat/palettes/illusion/phase-spiral-07.ogg';
import phaseSpiral07TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/phase-spiral-07-tail.ogg';
import breezeOfTheAncientsSupport04Asset from '../../../assets/soundEffect/combat/palettes/illusion/breeze-of-the-ancients-support-04.ogg';
import breezeOfTheAncientsSupport04TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/breeze-of-the-ancients-support-04-tail.ogg';
import breezeOfTheAncientsRestore07Asset from '../../../assets/soundEffect/combat/palettes/illusion/breeze-of-the-ancients-restore-07.ogg';
import breezeOfTheAncientsRestore07TailAsset from '../../../assets/soundEffect/combat/palettes/illusion/breeze-of-the-ancients-restore-07-tail.ogg';

export const illusionAudio: CombatSoundPalette = {
  name: 'illusion',
  release: [],
  impact: [
    {
      name: 'illusion-phase-spiral-06',
      file: phaseSpiral06Asset,
      volume: 0.684,
      onset: 0.044,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: phaseSpiral06TailAsset,
        delay: 0.364,
      },
    },
    {
      name: 'illusion-phase-spiral-08',
      file: phaseSpiral08Asset,
      volume: 0.581,
      onset: 0.012,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: phaseSpiral08TailAsset,
        delay: 0.332,
      },
    },
    {
      name: 'illusion-energy-rush-04',
      file: energyRush04Asset,
      volume: 0.432,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: energyRush04TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'illusion-doomed-impact-06',
      file: doomedImpact06Asset,
      volume: 0.435,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact06TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'illusion-doomed-impact-10',
      file: doomedImpact10Asset,
      volume: 0.57,
      onset: 0.008,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: doomedImpact10TailAsset,
        delay: 0.608,
      },
    },
    {
      name: 'illusion-phase-spiral-07',
      file: phaseSpiral07Asset,
      volume: 0.573,
      onset: 0.004,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: phaseSpiral07TailAsset,
        delay: 0.6,
      },
    },
  ],
  support: [
    {
      name: 'illusion-breeze-of-the-ancients-support-04',
      file: breezeOfTheAncientsSupport04Asset,
      volume: 0.12,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: breezeOfTheAncientsSupport04TailAsset,
        delay: 0.32,
      },
    },
  ],
  restore: [
    {
      name: 'illusion-breeze-of-the-ancients-restore-07',
      file: breezeOfTheAncientsRestore07Asset,
      volume: 0.148,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: breezeOfTheAncientsRestore07TailAsset,
        delay: 0.32,
      },
    },
  ],
};
