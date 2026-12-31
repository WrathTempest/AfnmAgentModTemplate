import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { retreatingFlash } from '../../../techniques/fist/4/retreatingFlash';
import { targetPressurepoint } from '../../../techniques/fist/5/targetPressurepoint';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { flickerFist } from '../../../techniques/fist/5/flickerFist';
import { rendingClaw } from '../../../techniques/fist/3/rendingClaw';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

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
        craneStance,
        visualiseSuccess,
        palmBlast,
        visualiseVictory,
        retreatingFlash,
      ],
    },
    {
      name: 'kick',
      techniques: [
        flickerFist,
        craneStance,
        craneStance,
        craneStance,
        flashingFootwork,
        targetPressurepoint,
        rendingClaw,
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
  artefacts: [shatterstrikePlus],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
  ],
};
