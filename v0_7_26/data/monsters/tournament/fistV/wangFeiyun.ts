import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { targetPressurepoint } from '../../../techniques/fist/5/targetPressurepoint';
import { craneStance } from '../../../techniques/fist/1/craneStance';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Feiyun',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'focus',
      techniques: [
        turtleInfusion,
        sealMeridian,
        aggressiveAdvance,
        flashingFootwork,
        visualiseSuccess,
        visualiseSuccess,
        craneStance,
      ],
    },
    {
      name: 'kick',
      techniques: [
        dragonInfusion,
        surgingFist,
        surgingFist,
        flashingFootwork,
        targetPressurepoint,
        crashingMountain,
        focusBlast,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'focus',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [yichanVoulgePlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.pillarCreation,
    },
  ],
};
