import { genericMan3 } from '../../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { depravedCulmination } from '../../../techniques/blood/3/depravedCulmination';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';

export const chenXuejian: EnemyEntity = {
  ...genericMan3,
  name: 'Chen Xuejian',

  imageScale: 1,
  realm: 'coreFormation',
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
        exsanguinate,
        exsanguinate,
        consumeCorruption,
        depravedCulmination,
      ],
    },
    {
      name: 'attack',
      techniques: [
        exsanguinate,
        exsanguinate,
        exsanguinate,
        consumeCorruption,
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
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
