import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';

export const zhangQuiangui: EnemyEntity = {
  ...genericMan2,
  name: 'Zhang Quiangui',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [cleanseBlood, clottedBarrier, clottedBarrier],
    },
    {
      name: 'bolt',
      techniques: [bloodBolt, bloodBolt, bloodBolt],
    },
    {
      name: 'cleanse',
      techniques: [cleanseBlood, arterialEjection, clottedBarrier],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'bolt',
    },
    {
      kind: 'single',
      stance: 'bolt',
    },
    {
      kind: 'single',
      stance: 'cleanse',
    },
  ],
  rotationOverrides: [
    {
      condition: '1',
      kind: 'single',
      stance: 'setup',
    },
  ],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.bodyForging,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.bodyForging,
    },
  ],
};
