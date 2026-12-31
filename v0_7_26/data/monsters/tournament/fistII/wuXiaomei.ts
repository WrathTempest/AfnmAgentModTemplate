import { genericWoman5 } from '../../../characters/generic/genericWoman5';
import { EnemyEntity } from '../../../../types/entity';

import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';

export const wuXiaomei: EnemyEntity = {
  ...genericWoman5,
  name: 'Wu Xiaomei',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'seal',
      techniques: [sealMeridian, sealMeridian, aggressiveAdvance, aggressiveAdvance],
    },
    {
      name: 'blast',
      techniques: [crashingMountain, advancingFist, advancingFist, palmBlast],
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
  artefacts: [hundredYearBlade],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
  ],
};
