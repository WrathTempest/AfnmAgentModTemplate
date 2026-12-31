import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { craneStance } from '../../../techniques/fist/1/craneStance';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'blast',
      techniques: [dragonInfusion, craneStance, spinningKick, spinningKick, crashingMountain],
    },
    {
      name: 'punch',
      techniques: [aggressiveAdvance, advancingFist, visualiseSuccess, craneStance, surgingFist],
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
  artefacts: [skyfallBowPlus],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
  ],
};
