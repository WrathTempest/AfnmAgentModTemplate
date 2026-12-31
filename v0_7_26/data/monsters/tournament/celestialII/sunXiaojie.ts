import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { lunarRebuke } from '../../../techniques/celestial/2/lunarRebuke';
import { middayRejuvenation } from '../../../techniques/celestial/2/middayRejuvenation';
import { moonveil } from '../../../techniques/celestial/1/moonveil';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [moonveil, moonrise, lunarRebuke, middayRejuvenation],
    },
    {
      name: 'setup',
      techniques: [sunrise, moonrise, sunrise, moonrise],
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
  ],
};
