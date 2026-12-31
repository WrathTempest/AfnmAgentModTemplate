import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { middayRejuvenation } from '../../../techniques/celestial/2/middayRejuvenation';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { nightimeFury } from '../../../techniques/celestial/3/nightimeFury';
import { moonveil } from '../../../techniques/celestial/1/moonveil';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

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
      techniques: [dayspring, middayRejuvenation, nightimeFury, searingLance, moonveil],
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
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
