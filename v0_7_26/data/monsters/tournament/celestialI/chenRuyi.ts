import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Lin',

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
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.bodyForging,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.bodyForging,
    },
  ],
};
