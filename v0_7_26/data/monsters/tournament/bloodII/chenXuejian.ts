import { genericMan3 } from '../../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { congeal } from '../../../techniques/blood/1/congeal';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';

export const chenXuejian: EnemyEntity = {
  ...genericMan3,
  name: 'Chen Xuejian',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [clottedBarrier, clottedBarrier, congeal, consumeCorruption],
    },
    {
      name: 'attack',
      techniques: [exsanguinate, exsanguinate, consumeCorruption, consumeCorruption],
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
  artefacts: [celestialTalon],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
