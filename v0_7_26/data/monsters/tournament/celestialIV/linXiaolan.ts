import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { solarFlare } from '../../../techniques/celestial/4/solarFlare';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { dawnFlash } from '../../../techniques/celestial/3/dawnFlash';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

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
      techniques: [dayspring, dawningRage, chillingRadiance, solarFlare, lunarChill, dawnFlash],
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
