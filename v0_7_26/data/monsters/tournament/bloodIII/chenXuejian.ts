import { genericMan3 } from '../../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { depravedCulmination } from '../../../techniques/blood/3/depravedCulmination';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { ritualOfRegeneration } from '../../../techniques/blood/3/ritualOfRegeneration';

export const chenXuejian: EnemyEntity = {
  ...genericMan3,
  name: 'Chen Xuejian',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [
        clottedBarrier,
        clottedBarrier,
        ritualOfRegeneration,
        bloodBolt,
        consumeCorruption,
      ],
    },
    {
      name: 'attack',
      techniques: [
        clottedBarrier,
        exsanguinate,
        arterialEjection,
        consumeCorruption,
        depravedCulmination,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'block',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
