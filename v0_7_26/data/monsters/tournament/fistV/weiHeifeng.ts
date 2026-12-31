import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { backstep } from '../../../techniques/fist/2/backstep';

export const weiHeifeng: EnemyEntity = {
  ...genericMan5,
  name: 'Wei Heifeng',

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
        turtleInfusion,
        sealMeridian,
        craneStance,
        craneStance,
        visualiseSuccess,
        sealMeridian,
        flashingFootwork,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        flashingFootwork,
        surgingFist,
        meteorKick,
        focusBlast,
        backstep,
        focusBlast,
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
      condition: 'hp < 0.5 * maxhp',
      pill: regenPillPlusMap.pillarCreation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.pillarCreation,
    },
  ],
};
