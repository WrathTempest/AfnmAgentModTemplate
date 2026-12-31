import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { moonveil } from '../../../techniques/celestial/1/moonveil';
import { heavenlyBlast } from '../../../techniques/celestial/2/heavenlyBlast';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Lin',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [moonrise, moonveil, heavenlyBlast, moonveil],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [hundredYearBlade],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
  ],
};
