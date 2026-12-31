import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { rendingClaw } from '../../../techniques/fist/3/rendingClaw';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { craneStance } from '../../../techniques/fist/1/craneStance';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'seal',
      techniques: [
        sealMeridian,
        sealMeridian,
        aggressiveAdvance,
        aggressiveAdvance,
        aggressiveAdvance,
      ],
    },
    {
      name: 'blast',
      techniques: [dragonInfusion, craneStance, focusBlast, focusBlast, rendingClaw],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'seal',
    },
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [yichanCenser],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.qiCondensation,
    },
  ],
};
