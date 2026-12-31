import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';

export const wangChisheng: EnemyEntity = {
  ...genericMan5,
  name: 'Wang Chisheng',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [clottedBarrier, clottedBarrier, consumeCorruption],
    },
    {
      name: 'attack',
      techniques: [arterialEjection, consumeCorruption, consumeCorruption],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'block',
    },
  ],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.bodyForging,
    },
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.bodyForging,
    },
  ],
};
