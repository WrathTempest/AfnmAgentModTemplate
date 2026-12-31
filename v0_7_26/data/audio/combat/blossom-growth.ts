import type { CombatSoundPalette } from '../../../types/combatAudio';
import { blossomHit } from './hit';
import { healSounds } from './support';
import rootEruption01Asset from '../../../assets/soundEffect/combat/palettes/blossom-growth/root-eruption-01.ogg';
import rootEruption01TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-growth/root-eruption-01-tail.ogg';
import rootEruption02Asset from '../../../assets/soundEffect/combat/palettes/blossom-growth/root-eruption-02.ogg';
import rootEruption02TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-growth/root-eruption-02-tail.ogg';
import rootEruption03Asset from '../../../assets/soundEffect/combat/palettes/blossom-growth/root-eruption-03.ogg';
import rootEruption03TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-growth/root-eruption-03-tail.ogg';
import fungalEruption04Asset from '../../../assets/soundEffect/combat/palettes/blossom-growth/fungal-eruption-04.ogg';
import fungalEruption04TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-growth/fungal-eruption-04-tail.ogg';
import livingGrowthSupport03Asset from '../../../assets/soundEffect/combat/palettes/blossom-growth/living-growth-support-03.ogg';
import livingGrowthSupport03TailAsset from '../../../assets/soundEffect/combat/palettes/blossom-growth/living-growth-support-03-tail.ogg';

export const blossomGrowthAudio: CombatSoundPalette = {
  name: 'blossom-growth',
  contact: blossomHit,
  release: [],
  impact: [
    {
      name: 'blossom-growth-root-eruption-01',
      file: rootEruption01Asset,
      volume: 0.341,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: rootEruption01TailAsset,
        delay: 0.36,
      },
    },
    {
      name: 'blossom-growth-root-eruption-02',
      file: rootEruption02Asset,
      volume: 0.477,
      onset: 0.012,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: rootEruption02TailAsset,
        delay: 0.372,
      },
    },
    {
      name: 'blossom-growth-root-eruption-03',
      file: rootEruption03Asset,
      volume: 0.415,
      onset: 0.0,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: rootEruption03TailAsset,
        delay: 0.68,
      },
    },
    {
      name: 'blossom-growth-fungal-eruption-04',
      file: fungalEruption04Asset,
      volume: 0.389,
      onset: 0.004,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: fungalEruption04TailAsset,
        delay: 0.684,
      },
    },
  ],
  support: [
    {
      name: 'blossom-growth-living-growth-support-03',
      file: livingGrowthSupport03Asset,
      volume: 0.123,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: livingGrowthSupport03TailAsset,
        delay: 0.3,
      },
    },
  ],
  restore: healSounds,
};
