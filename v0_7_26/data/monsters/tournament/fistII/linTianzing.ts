import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { backstep } from '../../../techniques/fist/2/backstep';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'stack',
      techniques: [sealMeridian, craneStance, craneStance, advancingFist],
    },
    {
      name: 'blast',
      techniques: [backstep, sealMeridian, palmBlast, palmBlast],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'stack',
    },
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
  artefacts: [celestialTalon],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
