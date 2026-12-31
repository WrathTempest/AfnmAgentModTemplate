import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { flickerFist } from '../../../techniques/fist/5/flickerFist';
import { exposeMeridian } from '../../../techniques/fist/5/exposeMeridian';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { craneStance } from '../../../techniques/fist/1/craneStance';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [
        dragonInfusion,
        advancingFist,
        craneStance,
        aggressiveAdvance,
        aggressiveAdvance,
        flashingFootwork,
        craneStance,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        exposeMeridian,
        flickerFist,
        rippleFist,
        advancingFist,
        crashingMountain,
        flashingFootwork,
      ],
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
  artefacts: [shatterstrikePlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.pillarCreation,
    },
  ],
};
