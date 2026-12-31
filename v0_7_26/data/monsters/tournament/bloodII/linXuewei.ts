import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';
import { versatileBlood } from '../../../techniques/blood/2/versatileBlood';

export const linXuewei: EnemyEntity = {
  ...genericWoman2,
  name: 'Lin Xuewei',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'heal',
      techniques: [cleanseBlood, arterialEjection, arterialEjection, bloodBolt],
    },
    {
      name: 'attack',
      techniques: [arterialEjection, arterialEjection, versatileBlood, bloodBolt],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'heal',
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
      pill: healingPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
