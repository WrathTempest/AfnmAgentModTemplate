import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import { healSounds } from './support';
import blastingDune09Asset from '../../../assets/soundEffect/combat/palettes/gale/blasting-dune-09.ogg';
import blastingDune09TailAsset from '../../../assets/soundEffect/combat/palettes/gale/blasting-dune-09-tail.ogg';
import blastingDune10Asset from '../../../assets/soundEffect/combat/palettes/gale/blasting-dune-10.ogg';
import blastingDune10TailAsset from '../../../assets/soundEffect/combat/palettes/gale/blasting-dune-10-tail.ogg';
import blastingDune11Asset from '../../../assets/soundEffect/combat/palettes/gale/blasting-dune-11.ogg';
import blastingDune11TailAsset from '../../../assets/soundEffect/combat/palettes/gale/blasting-dune-11-tail.ogg';
import blazingImpact04Asset from '../../../assets/soundEffect/combat/palettes/gale/blazing-impact-04.ogg';
import blazingImpact04TailAsset from '../../../assets/soundEffect/combat/palettes/gale/blazing-impact-04-tail.ogg';
import blazingImpact05Asset from '../../../assets/soundEffect/combat/palettes/gale/blazing-impact-05.ogg';
import blazingImpact05TailAsset from '../../../assets/soundEffect/combat/palettes/gale/blazing-impact-05-tail.ogg';
import glimmeringFluxSupport04Asset from '../../../assets/soundEffect/combat/palettes/gale/glimmering-flux-support-04.ogg';
import glimmeringFluxSupport04TailAsset from '../../../assets/soundEffect/combat/palettes/gale/glimmering-flux-support-04-tail.ogg';

export const galeAudio: CombatSoundPalette = {
  name: 'gale',
  contact: schoolHits.cloud,
  release: [],
  impact: [
    {
      name: 'gale-blasting-dune-09',
      file: blastingDune09Asset,
      volume: 0.405,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune09TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'gale-blasting-dune-10',
      file: blastingDune10Asset,
      volume: 0.423,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune10TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'gale-blasting-dune-11',
      file: blastingDune11Asset,
      volume: 0.414,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: blastingDune11TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'gale-blazing-impact-04',
      file: blazingImpact04Asset,
      volume: 0.804,
      onset: 0.008,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: blazingImpact04TailAsset,
        delay: 0.608,
      },
    },
    {
      name: 'gale-blazing-impact-05',
      file: blazingImpact05Asset,
      volume: 0.687,
      onset: 0.004,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: blazingImpact05TailAsset,
        delay: 0.604,
      },
    },
  ],
  support: [
    {
      name: 'gale-glimmering-flux-support-04',
      file: glimmeringFluxSupport04Asset,
      volume: 0.131,
      onset: 0.0,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: glimmeringFluxSupport04TailAsset,
        delay: 0.32,
      },
    },
  ],
  restore: healSounds,
};
