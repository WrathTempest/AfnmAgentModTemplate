import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';

export const weiHeifeng: EnemyEntity = {
  ...genericMan5,
  name: 'Wei Heifeng',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'seal',
      techniques: [sealMeridian, craneStance, craneStance, visualiseSuccess, sealMeridian],
    },
    {
      name: 'blast',
      techniques: [craneStance, surgingFist, meteorKick, focusBlast, focusBlast],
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
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
};
