import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { moonlight, sunlight } from '../../../techniques/celestial/celestial';
import { eclipticAnnihilation } from '../../../techniques/celestial/3/eclipticAnnihilation';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { heavenlyEnhancement } from '../../../techniques/celestial/4/heavenlyEnhancement';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { nightfall } from '../../../techniques/celestial/4/nightfall';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        sunrise,
        intensifyLight,
        searingLance,
        deepenShadows,
        heavenlyEnhancement,
        nightfall,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        sunrise,
        intensifyLight,
        eclipticBlast,
        eclipticBlast,
        eclipticBlast,
        eclipticAnnihilation,
      ],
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
      condition: `(${moonlight.name} + ${sunlight.name}) > 30`,
      repeatable: true,
      stance: 'unleash',
    },
  ],
  drops: [],
  artefacts: [yichanCenser],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
