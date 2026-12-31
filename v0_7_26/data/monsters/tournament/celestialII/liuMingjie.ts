import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [moonStrike, intensifyLight, moonrise, eclipticBlast],
    },
    {
      name: 'setup',
      techniques: [sunrise, intensifyLight, moonrise, deepenShadows],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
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
  artefacts: [hundredYearBlade],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
  ],
};
