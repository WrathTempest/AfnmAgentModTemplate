import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { heavenlyBlast } from '../../../techniques/celestial/2/heavenlyBlast';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { nightimeFury } from '../../../techniques/celestial/3/nightimeFury';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Lin',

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
      techniques: [dayspring, sunStrike, nightimeFury, heavenlyBlast, chillingRadiance],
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
  artefacts: [skyfallBow],
  talismans: [dawnTalismanIII],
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
