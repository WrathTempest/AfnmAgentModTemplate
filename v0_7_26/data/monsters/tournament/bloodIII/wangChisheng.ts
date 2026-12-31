import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';

import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { corruptExcess } from '../../../techniques/blood/3/corruptExcess';
import { versatileBlood } from '../../../techniques/blood/2/versatileBlood';
import { profaneExchange } from '../../../techniques/blood/3/profaneExchange';
import { chenmaiBell } from '../../../items/artefacts/chenmaiBell';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { profaneResonance } from '../../../techniques/blood/3/profaneResonance';

export const wangChisheng: EnemyEntity = {
  ...genericMan5,
  name: 'Wang Chisheng',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [
        surgingCorruption,
        corruptExcess,
        corruptExcess,
        profaneResonance,
        profaneExchange,
      ],
    },
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        arterialEjection,
        arterialEjection,
        versatileBlood,
        arterialEjection,
      ],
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
  artefacts: [chenmaiBell],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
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
