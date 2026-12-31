import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { moonlight, sunlight } from '../../../techniques/celestial/celestial';
import { eclipticAnnihilation } from '../../../techniques/celestial/3/eclipticAnnihilation';
import { dawnFlash } from '../../../techniques/celestial/3/dawnFlash';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { nightimeFury } from '../../../techniques/celestial/3/nightimeFury';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [moonrise, deepenShadows, chillingRadiance, intensifyLight, dawnFlash],
    },
    {
      name: 'unleash',
      techniques: [moonrise, deepenShadows, nightimeFury, intensifyLight, eclipticAnnihilation],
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
      condition: `(${moonlight.name} + ${sunlight.name}) > 9`,
      repeatable: true,
      stance: 'unleash',
    },
  ],
  drops: [],
  artefacts: [yichanCenser],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
