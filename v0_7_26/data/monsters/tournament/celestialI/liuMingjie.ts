import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';
import { sunrise } from '../../../techniques/celestial/1/sunrise';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'blast',
      techniques: [sunStrike, deepenShadows, moonStrike],
    },
    {
      name: 'setup',
      techniques: [sunrise, sunStrike, moonStrike],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'setup',
      condition: '1',
    },
  ],
  drops: [],
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.bodyForging,
    },
  ],
};
