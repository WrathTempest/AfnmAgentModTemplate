import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { dawnFlash } from '../../../techniques/celestial/3/dawnFlash';
import { eclipticAnnihilation } from '../../../techniques/celestial/3/eclipticAnnihilation';
import { nightimeFury } from '../../../techniques/celestial/3/nightimeFury';
import { moonlight, sunlight } from '../../../techniques/celestial/celestial';
import { heavenlyEnhancement } from '../../../techniques/celestial/4/heavenlyEnhancement';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Feiyun',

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
        moonrise,
        deepenShadows,
        chillingRadiance,
        intensifyLight,
        heavenlyEnhancement,
        dawnFlash,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        moonrise,
        deepenShadows,
        nightimeFury,
        intensifyLight,
        heavenlyEnhancement,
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
      condition: `(${moonlight.name} + ${sunlight.name}) > 20`,
      repeatable: true,
      stance: 'unleash',
    },
  ],
  drops: [],
  artefacts: [yichanCenser],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
  ],
};
