import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { profaneExchange } from '../../../techniques/blood/3/profaneExchange';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { congeal } from '../../../techniques/blood/1/congeal';
import { ritualOfRegeneration } from '../../../techniques/blood/3/ritualOfRegeneration';
import { ritualOfWounding } from '../../../techniques/blood/2/ritualOfWounding';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';

export const zhangQuiangui: EnemyEntity = {
  ...genericMan2,
  name: 'Zhang Quiangui',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        surgingCorruption,
        clottedBarrier,
        profaneExchange,
        ritualOfRegeneration,
        congeal,
      ],
    },
    {
      name: 'bolt',
      techniques: [surgingCorruption, bloodBolt, ritualOfRegeneration, ritualOfWounding, congeal],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'bolt',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [],
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
