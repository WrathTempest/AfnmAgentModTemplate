import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { exposeMeridian } from '../../../techniques/fist/5/exposeMeridian';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { goldenTigerStrike } from '../../../techniques/fist/5/goldenTigerStrike';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'seal',
      techniques: [
        turtleInfusion,
        sealMeridian,
        exposeMeridian,
        aggressiveAdvance,
        craneStance,
        craneStance,
        flashingFootwork,
      ],
    },
    {
      name: 'blast',
      techniques: [
        goldenTigerStrike,
        aggressiveAdvance,
        flashingFootwork,
        craneStance,
        focusBlast,
        focusBlast,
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
  artefacts: [shatterstrikePlus],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
  ],
};
