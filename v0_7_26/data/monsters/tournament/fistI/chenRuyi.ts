import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [advancingFist, advancingFist, advancingFist],
    },
    {
      name: 'blast',
      techniques: [advancingFist, palmBlast, palmBlast],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'punch',
    },
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.bodyForging,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.bodyForging,
    },
  ],
};
