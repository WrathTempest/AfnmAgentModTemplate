import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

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
      techniques: [sealMeridian, sealMeridian, aggressiveAdvance, craneStance],
    },
    {
      name: 'blast',
      techniques: [sealMeridian, advancingFist, advancingFist, crashingMountain],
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
  artefacts: [celestialTalon],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.meridianOpening,
    },
  ],
};
