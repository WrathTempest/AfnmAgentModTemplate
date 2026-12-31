import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { backstep } from '../../../techniques/fist/2/backstep';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [advancingFist, advancingFist, advancingFist, aggressiveAdvance],
    },
    {
      name: 'blast',
      techniques: [backstep, palmBlast, palmBlast, palmBlast],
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
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
  ],
};
