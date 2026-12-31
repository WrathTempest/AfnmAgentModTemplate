import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { middayRejuvenation } from '../../../techniques/celestial/2/middayRejuvenation';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { nightimeFury } from '../../../techniques/celestial/3/nightimeFury';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [intensifyLight, middayRejuvenation, deepenShadows, nightimeFury, eclipticBlast],
    },
    {
      name: 'setup',
      techniques: [dayspring, intensifyLight, moonrise, deepenShadows, lunarChill],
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
  talismans: [dawnTalismanIII],
  artefacts: [skyfallBow],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
  ],
};
