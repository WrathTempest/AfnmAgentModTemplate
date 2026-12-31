import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { moonveil } from '../../../techniques/celestial/1/moonveil';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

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
      techniques: [moonveil, sunStrike, deepenShadows],
    },
    {
      name: 'setup',
      techniques: [moonrise, moonStrike, sunStrike],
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
      pill: ironskinPillPlusMap.bodyForging,
    },
  ],
};
