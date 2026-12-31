import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [advancingFist, advancingFist, advancingFist, flashingFootwork],
    },
    {
      name: 'blast',
      techniques: [sealMeridian, flashingFootwork, crashingMountain, meteorKick],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'punch',
    },
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [hundredYearBlade],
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
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
  ],
};
