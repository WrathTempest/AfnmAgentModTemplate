import type { CombatSoundPalette } from '../../../types/combatAudio';
import { blossomHit } from './hit';
import { healSounds } from './support';
import sporeExhalation01Asset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-exhalation-01.ogg';
import sporeExhalation01TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-exhalation-01-tail.ogg';
import sporeExhalation02Asset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-exhalation-02.ogg';
import sporeExhalation02TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-exhalation-02-tail.ogg';
import sporeRupture01Asset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-rupture-01.ogg';
import sporeRupture01TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-rupture-01-tail.ogg';
import sporeRupture02Asset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-rupture-02.ogg';
import sporeRupture02TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-spore/spore-rupture-02-tail.ogg';
import mycelialGrowthSupport03Asset from '../../../assets/soundEffect/combat/palettes/blossom-spore/mycelial-growth-support-03.ogg';
import mycelialGrowthSupport03TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-spore/mycelial-growth-support-03-tail.ogg';

export const blossomSporeAudio: CombatSoundPalette = {
  name: 'blossom-spore',
  contact: blossomHit,
  release: [],
  impact: [
    {
      name: 'blossom-spore-spore-exhalation-01',
      file: sporeExhalation01Asset,
      volume: 0.526,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: sporeExhalation01TailAsset,
        delay: 0.36,
      },
    },
    {
      name: 'blossom-spore-spore-exhalation-02',
      file: sporeExhalation02Asset,
      volume: 0.504,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: sporeExhalation02TailAsset,
        delay: 0.36,
      },
    },
    {
      name: 'blossom-spore-spore-rupture-01',
      file: sporeRupture01Asset,
      volume: 0.401,
      onset: 0.0,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: sporeRupture01TailAsset,
        delay: 0.62,
      },
    },
    {
      name: 'blossom-spore-spore-rupture-02',
      file: sporeRupture02Asset,
      volume: 0.389,
      onset: 0.004,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: sporeRupture02TailAsset,
        delay: 0.624,
      },
    },
  ],
  support: [
    {
      name: 'blossom-spore-mycelial-growth-support-03',
      file: mycelialGrowthSupport03Asset,
      volume: 0.123,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: mycelialGrowthSupport03TailAsset,
        delay: 0.3,
      },
    },
  ],
  restore: healSounds,
};
