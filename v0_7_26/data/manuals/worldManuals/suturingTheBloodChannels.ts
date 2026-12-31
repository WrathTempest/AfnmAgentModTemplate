import { ManualItem } from '../../../types';
import { profaneMending } from '../../techniques/blood/manual/3/profaneMending';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { congeal } from '../../techniques/blood/1/congeal';
import { profaneBarrage } from '../../techniques/blood/1/profaneBarrage';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { bloodBolt } from '../../techniques/blood/1/bloodBolt';
import { profaneExchange } from '../../techniques/blood/3/profaneExchange';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { bleedingMark } from '../../techniques/blood/2/bleedingMark';
import { depravedCulmination } from '../../techniques/blood/3/depravedCulmination';

export const suturingTheBloodChannelsManual: ManualItem = {
  name: 'Suturing the Blood Channels',
  icon: profaneMending.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: profaneMending.name,
  style: {
    name: 'Suturing the Blood Channels',
    stances: [
      {
        name: 'Trace the Wound',
        stance: [
          clottedBarrier.name,
          congeal.name,
          profaneBarrage.name,
          profaneResonance.name,
          bloodBolt.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Join the Channels',
        stance: [
          profaneMending.name,
          clottedBarrier.name,
          profaneExchange.name,
          profaneVitality.name,
          congeal.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Tighten the Knot',
        stance: [
          surgingCorruption.name,
          profaneMending.name,
          bleedingMark.name,
          congeal.name,
          depravedCulmination.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    'In the early years of teaching the profane arts, it was common for two disciples practising the same sequence to arrive at the physician with quite different wounds. One had given his blood to strengthen his body, the other to sustain a barrage. The physician who attended them learned both disciplines herself. Where the two drew upon the same vein, she found she could send restorative qi back along it. Her pupils still learn to tie this knot before they are permitted to loose a single bolt.',
  stacks: 1,
  rarity: 'qitouched',
};
