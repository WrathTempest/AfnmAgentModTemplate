import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';

export const weiHeifeng: EnemyEntity = {
  ...genericMan5,
  name: 'Wei Heifeng',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'seal',
      techniques: [sealMeridian, craneStance, visualiseSuccess, sealMeridian],
    },
    {
      name: 'blast',
      techniques: [craneStance, focusBlast, focusBlast, focusBlast],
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
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
  ],
};
