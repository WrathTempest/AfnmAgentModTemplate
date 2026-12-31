import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import bloodlightPierce01Asset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-01.ogg';
import bloodlightPierce01TailAsset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-01-tail.ogg';
import bloodlightPierce07Asset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-07.ogg';
import bloodlightPierce07TailAsset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-07-tail.ogg';
import bloodlightPierce08Asset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-08.ogg';
import bloodlightPierce08TailAsset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-08-tail.ogg';
import bloodlightPierce16Asset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-16.ogg';
import bloodlightPierce16TailAsset from '../../../assets/soundEffect/combat/palettes/blood/bloodlight-pierce-16-tail.ogg';
import bubbleRush07Asset from '../../../assets/soundEffect/combat/palettes/blood/bubble-rush-07.ogg';
import bubbleRush07TailAsset from '../../../assets/soundEffect/combat/palettes/blood/bubble-rush-07-tail.ogg';
import corruptedBile01Asset from '../../../assets/soundEffect/combat/palettes/blood/corrupted-bile-01.ogg';
import corruptedBile01TailAsset from '../../../assets/soundEffect/combat/palettes/blood/corrupted-bile-01-tail.ogg';
import bubbleRushSupport12Asset from '../../../assets/soundEffect/combat/palettes/blood/bubble-rush-support-12.ogg';
import bubbleRushSupport12TailAsset from '../../../assets/soundEffect/combat/palettes/blood/bubble-rush-support-12-tail.ogg';
import bubbleRushRestore14Asset from '../../../assets/soundEffect/combat/palettes/blood/bubble-rush-restore-14.ogg';
import bubbleRushRestore14TailAsset from '../../../assets/soundEffect/combat/palettes/blood/bubble-rush-restore-14-tail.ogg';

export const bloodAudio: CombatSoundPalette = {
  name: 'blood',
  contact: schoolHits.blood,
  release: [],
  impact: [
    {
      name: 'blood-bloodlight-pierce-01',
      file: bloodlightPierce01Asset,
      volume: 0.499,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: bloodlightPierce01TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'blood-bloodlight-pierce-07',
      file: bloodlightPierce07Asset,
      volume: 0.436,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: bloodlightPierce07TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'blood-bloodlight-pierce-08',
      file: bloodlightPierce08Asset,
      volume: 0.417,
      onset: 0.02,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: bloodlightPierce08TailAsset,
        delay: 0.34,
      },
    },
    {
      name: 'blood-bloodlight-pierce-16',
      file: bloodlightPierce16Asset,
      volume: 0.458,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: bloodlightPierce16TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'blood-bubble-rush-07',
      file: bubbleRush07Asset,
      volume: 0.451,
      onset: 0.004,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: bubbleRush07TailAsset,
        delay: 0.604,
      },
    },
    {
      name: 'blood-corrupted-bile-01',
      file: corruptedBile01Asset,
      volume: 0.656,
      onset: 0.028,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: corruptedBile01TailAsset,
        delay: 0.628,
      },
    },
  ],
  support: [
    {
      name: 'blood-bubble-rush-support-12',
      file: bubbleRushSupport12Asset,
      volume: 0.102,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: bubbleRushSupport12TailAsset,
        delay: 0.32,
      },
    },
  ],
  restore: [
    {
      name: 'blood-bubble-rush-restore-14',
      file: bubbleRushRestore14Asset,
      volume: 0.134,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: bubbleRushRestore14TailAsset,
        delay: 0.32,
      },
    },
  ],
};
