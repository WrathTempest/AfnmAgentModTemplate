import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { internalFocus } from '../../../techniques/blood/4/internalFocus';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';

export const zhouXueyun: EnemyEntity = {
  ...genericWoman4,
  name: 'Zhou Xueyun',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        exsanguinate,
        exsanguinate,
        internalFocus,
        exsanguinate,
        arterialEjection,
        consumeCorruption,
      ],
    },
  ],
  stanceRotation: [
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
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
