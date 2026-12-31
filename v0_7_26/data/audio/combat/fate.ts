import type { CombatSoundPalette } from '../../../types/combatAudio';
import { healSounds } from './support';
import doomedImpact01Asset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-01.ogg';
import doomedImpact01TailAsset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-01-tail.ogg';
import doomedImpact02Asset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-02.ogg';
import doomedImpact02TailAsset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-02-tail.ogg';
import doomedImpact03Asset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-03.ogg';
import doomedImpact03TailAsset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-03-tail.ogg';
import doomedImpact04Asset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-04.ogg';
import doomedImpact04TailAsset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-04-tail.ogg';
import doomedImpact09Asset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-09.ogg';
import doomedImpact09TailAsset from '../../../assets/soundEffect/combat/palettes/fate/doomed-impact-09-tail.ogg';
import riftOfDread01Asset from '../../../assets/soundEffect/combat/palettes/fate/rift-of-dread-01.ogg';
import riftOfDread01TailAsset from '../../../assets/soundEffect/combat/palettes/fate/rift-of-dread-01-tail.ogg';
import breezeOfTheAncientsSupport02Asset from '../../../assets/soundEffect/combat/palettes/fate/breeze-of-the-ancients-support-02.ogg';
import breezeOfTheAncientsSupport02TailAsset from '../../../assets/soundEffect/combat/palettes/fate/breeze-of-the-ancients-support-02-tail.ogg';

export const fateAudio: CombatSoundPalette = {
  name: 'fate',
  release: [],
  impact: [
    {
      name: 'fate-doomed-impact-01',
      file: doomedImpact01Asset,
      volume: 0.483,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact01TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'fate-doomed-impact-02',
      file: doomedImpact02Asset,
      volume: 0.504,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact02TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'fate-doomed-impact-03',
      file: doomedImpact03Asset,
      volume: 0.446,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact03TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'fate-doomed-impact-04',
      file: doomedImpact04Asset,
      volume: 0.594,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: doomedImpact04TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'fate-doomed-impact-09',
      file: doomedImpact09Asset,
      volume: 0.745,
      onset: 0.0,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: doomedImpact09TailAsset,
        delay: 0.6,
      },
    },
    {
      name: 'fate-rift-of-dread-01',
      file: riftOfDread01Asset,
      volume: 0.469,
      onset: 0.024,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: riftOfDread01TailAsset,
        delay: 0.624,
      },
    },
  ],
  support: [
    {
      name: 'fate-breeze-of-the-ancients-support-02',
      file: breezeOfTheAncientsSupport02Asset,
      volume: 0.124,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: breezeOfTheAncientsSupport02TailAsset,
        delay: 0.32,
      },
    },
  ],
  restore: healSounds,
};
