import { genericWoman5 } from '../../../characters/generic/genericWoman5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { clottedBarrier } from '../../../techniques/blood/1/clottedBarrier';
import { cleanseBlood } from '../../../techniques/blood/1/cleanseBlood';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { ritualOfWounding } from '../../../techniques/blood/2/ritualOfWounding';
import { ritualOfRegeneration } from '../../../techniques/blood/3/ritualOfRegeneration';

export const liXueyan: EnemyEntity = {
  ...genericWoman5,
  name: 'Li Xueyan',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        clottedBarrier,
        ritualOfWounding,
        ritualOfRegeneration,
        consumeCorruption,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        surgingCorruption,
        cleanseBlood,
        ritualOfWounding,
        ritualOfRegeneration,
        consumeCorruption,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [skyfallBow],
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
