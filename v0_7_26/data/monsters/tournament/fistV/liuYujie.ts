import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { exposeMeridian } from '../../../techniques/fist/5/exposeMeridian';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';
import { flickerFist } from '../../../techniques/fist/5/flickerFist';
import { targetPressurepoint } from '../../../techniques/fist/5/targetPressurepoint';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { craneStance } from '../../../techniques/fist/1/craneStance';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'pillarCreation',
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
        craneStance,
        flashingFootwork,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        exposeMeridian,
        visualiseVictory,
        flickerFist,
        flickerFist,
        targetPressurepoint,
        crashingMountain,
      ],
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
  artefacts: [yichanVoulgePlus],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.pillarCreation,
    },
  ],
};
