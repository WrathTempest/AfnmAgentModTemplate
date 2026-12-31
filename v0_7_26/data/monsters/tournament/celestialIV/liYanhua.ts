import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { rotationOfTheHeavens } from '../../../techniques/celestial/4/rotationOfTheHeavens';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { lunarRebuke } from '../../../techniques/celestial/2/lunarRebuke';
import { solarFlare } from '../../../techniques/celestial/4/solarFlare';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        rotationOfTheHeavens,
        deepenShadows,
        lunarChill,
        dawningRage,
        lunarRebuke,
        solarFlare,
      ],
    },
    {
      name: 'setup',
      techniques: [sunrise, moonrise, sunrise, moonrise, sunrise, moonrise],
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
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
  ],
};
