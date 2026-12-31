import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { lunarRebuke } from '../../../techniques/celestial/2/lunarRebuke';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { sunrise } from '../../../techniques/celestial/1/sunrise';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'medium+',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [deepenShadows, chillingRadiance, sunStrike, lunarRebuke, dawningRage],
    },
    {
      name: 'setup',
      techniques: [moonrise, sunrise, moonrise, sunrise, moonrise],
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
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
  ],
};
