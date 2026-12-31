import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { exposeMeridian } from '../../../techniques/fist/5/exposeMeridian';
import { targetPressurepoint } from '../../../techniques/fist/5/targetPressurepoint';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'stack',
      techniques: [
        turtleInfusion,
        sealMeridian,
        sealMeridian,
        craneStance,
        craneStance,
        flashingFootwork,
        exposeMeridian,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        craneStance,
        flashingFootwork,
        targetPressurepoint,
        crashingMountain,
        rippleFist,
        meteorKick,
      ],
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
  artefacts: [yichanVoulgePlus],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
  ],
};
