import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { profaneBarrage } from '../../../techniques/blood/1/profaneBarrage';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';

export const zhangQuiangui: EnemyEntity = {
  ...genericMan2,
  name: 'Zhang Quiangui',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [profaneBarrage, cleanseBlood, cleanseBlood, cleanseBlood],
    },
    {
      name: 'bolt',
      techniques: [arterialEjection, arterialEjection, bloodBolt, arterialEjection],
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
  artefacts: [celestialTalon],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
