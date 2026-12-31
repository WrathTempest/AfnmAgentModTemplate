import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'stack',
      techniques: [sealMeridian, rippleFist, craneStance, craneStance, flashingFootwork],
    },
    {
      name: 'blast',
      techniques: [dragonInfusion, flashingFootwork, crashingMountain, meteorKick, palmBlast],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'stack',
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
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
