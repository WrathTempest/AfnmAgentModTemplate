import { genericMan4 } from '../../../characters/generic/genericMan4';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';

export const zhangLongquan: EnemyEntity = {
  ...genericMan4,
  name: 'Zhang Longquan',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'focus',
      techniques: [sealMeridian, aggressiveAdvance, craneStance, visualiseVictory],
    },
    {
      name: 'kick',
      techniques: [flashingFootwork, meteorKick, focusBlast, rippleFist],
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
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [hundredYearBlade],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
  ],
};
