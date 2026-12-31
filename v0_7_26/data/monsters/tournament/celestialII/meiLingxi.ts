import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { lunarRebuke } from '../../../techniques/celestial/2/lunarRebuke';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [chillingRadiance, moonrise, lunarRebuke, dawningRage],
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
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
  ],
};
