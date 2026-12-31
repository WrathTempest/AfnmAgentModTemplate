import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { twilightFlare } from '../../../techniques/celestial/3/twilightFlare';
import { middayRejuvenation } from '../../../techniques/celestial/2/middayRejuvenation';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { heavenlyEnhancement } from '../../../techniques/celestial/4/heavenlyEnhancement';
import { moonveil } from '../../../techniques/celestial/1/moonveil';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        deepenShadows,
        chillingRadiance,
        middayRejuvenation,
        moonveil,
        dawningRage,
        heavenlyEnhancement,
      ],
    },
    {
      name: 'setup',
      techniques: [
        dayspring,
        intensifyLight,
        moonrise,
        deepenShadows,
        twilightFlare,
        heavenlyEnhancement,
      ],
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
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
  ],
};
