import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { chenmaiBell } from '../../../items/artefacts/chenmaiBell';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { twilightFlare } from '../../../techniques/celestial/3/twilightFlare';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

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
      techniques: [guardianStar, deepenShadows, twilightFlare, chillingRadiance, dawningRage],
    },
    {
      name: 'setup',
      techniques: [moonrise, deepenShadows, twilightFlare, lunarChill, dawningRage],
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
  artefacts: [chenmaiBell],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.qiCondensation,
    },
  ],
};
