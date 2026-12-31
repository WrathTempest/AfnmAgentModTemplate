import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'coreFormation',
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
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        flashingFootwork,
        spinningKick,
        crashingMountain,
        meteorKick,
        palmBlast,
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
  artefacts: [yichanChakrams],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
