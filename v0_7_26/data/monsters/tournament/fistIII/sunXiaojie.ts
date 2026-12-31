import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'focus',
      techniques: [
        sealMeridian,
        aggressiveAdvance,
        craneStance,
        visualiseSuccess,
        visualiseSuccess,
      ],
    },
    {
      name: 'kick',
      techniques: [dragonInfusion, craneStance, focusBlast, focusBlast, focusBlast],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'focus',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [skyfallBow],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
};
