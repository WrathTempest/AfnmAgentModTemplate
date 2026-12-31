import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import lightningArcHit04Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-04.ogg';
import lightningArcHit04TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-04-tail.ogg';
import lightningArcHit07Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-07.ogg';
import lightningArcHit07TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-07-tail.ogg';
import lightningArcHit15Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-15.ogg';
import lightningArcHit15TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-15-tail.ogg';
import lightningArcHit17Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-17.ogg';
import lightningArcHit17TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-17-tail.ogg';
import lightningArcHit01Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-01.ogg';
import lightningArcHit01TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-01-tail.ogg';
import lightningArcHit08Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-08.ogg';
import lightningArcHit08TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-08-tail.ogg';
import lightningArcHit12Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-12.ogg';
import lightningArcHit12TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-12-tail.ogg';
import lightningArcHit16Asset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-16.ogg';
import lightningArcHit16TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/lightning-arc-hit-16-tail.ogg';
import glimmeringFluxSupport01Asset from '../../../assets/soundEffect/combat/palettes/thunder/glimmering-flux-support-01.ogg';
import glimmeringFluxSupport01TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/glimmering-flux-support-01-tail.ogg';
import glimmeringFluxRestore03Asset from '../../../assets/soundEffect/combat/palettes/thunder/glimmering-flux-restore-03.ogg';
import glimmeringFluxRestore03TailAsset from '../../../assets/soundEffect/combat/palettes/thunder/glimmering-flux-restore-03-tail.ogg';

export const thunderAudio: CombatSoundPalette = {
  name: 'thunder',
  contact: schoolHits.cloud,
  release: [],
  impact: [
    {
      name: 'thunder-lightning-arc-hit-04',
      file: lightningArcHit04Asset,
      volume: 0.52,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: lightningArcHit04TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'thunder-lightning-arc-hit-07',
      file: lightningArcHit07Asset,
      volume: 0.562,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: lightningArcHit07TailAsset,
        delay: 0.348,
      },
    },
    {
      name: 'thunder-lightning-arc-hit-15',
      file: lightningArcHit15Asset,
      volume: 0.436,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: lightningArcHit15TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'thunder-lightning-arc-hit-17',
      file: lightningArcHit17Asset,
      volume: 0.5,
      onset: 0.02,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: lightningArcHit17TailAsset,
        delay: 0.34,
      },
    },
    {
      name: 'thunder-lightning-arc-hit-01',
      file: lightningArcHit01Asset,
      volume: 0.458,
      onset: 0.024,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: lightningArcHit01TailAsset,
        delay: 0.62,
      },
    },
    {
      name: 'thunder-lightning-arc-hit-08',
      file: lightningArcHit08Asset,
      volume: 0.441,
      onset: 0.024,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: lightningArcHit08TailAsset,
        delay: 0.624,
      },
    },
    {
      name: 'thunder-lightning-arc-hit-12',
      file: lightningArcHit12Asset,
      volume: 0.354,
      onset: 0.024,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: lightningArcHit12TailAsset,
        delay: 0.624,
      },
    },
    {
      name: 'thunder-lightning-arc-hit-16',
      file: lightningArcHit16Asset,
      volume: 0.352,
      onset: 0.028,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: lightningArcHit16TailAsset,
        delay: 0.628,
      },
    },
  ],
  support: [
    {
      name: 'thunder-glimmering-flux-support-01',
      file: glimmeringFluxSupport01Asset,
      volume: 0.142,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: glimmeringFluxSupport01TailAsset,
        delay: 0.32,
      },
    },
  ],
  restore: [
    {
      name: 'thunder-glimmering-flux-restore-03',
      file: glimmeringFluxRestore03Asset,
      volume: 0.222,
      onset: 0.048,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: glimmeringFluxRestore03TailAsset,
        delay: 0.368,
      },
    },
  ],
};
