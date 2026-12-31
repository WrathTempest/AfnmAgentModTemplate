import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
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
        craneStance,
        visualiseSuccess,
        visualiseSuccess,
      ],
    },
    {
      name: 'kick',
      techniques: [dragonInfusion, spinningKick, spinningKick, focusBlast, focusBlast, focusBlast],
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
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
  ],
};
