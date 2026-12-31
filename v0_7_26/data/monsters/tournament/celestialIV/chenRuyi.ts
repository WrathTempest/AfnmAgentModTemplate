import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { heavenlyBlast } from '../../../techniques/celestial/2/heavenlyBlast';
import { nightimeFury } from '../../../techniques/celestial/3/nightimeFury';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Lin',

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
      techniques: [dayspring, sunStrike, deepenShadows, nightimeFury, heavenlyBlast, lunarChill],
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
  talismans: [dawnTalismanIII],
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.coreFormation,
    },
  ],
};
