import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Feiyun',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'focus',
      techniques: [
        sealMeridian,
        aggressiveAdvance,
        flashingFootwork,
        visualiseSuccess,
        visualiseSuccess,
      ],
    },
    {
      name: 'kick',
      techniques: [surgingFist, surgingFist, surgingFist, crashingMountain, focusBlast],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'focus',
    },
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
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [yichanCenser],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
};
