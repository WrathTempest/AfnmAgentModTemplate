import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { twilightFlare } from '../../../techniques/celestial/3/twilightFlare';
import { heavenlyEnhancement } from '../../../techniques/celestial/4/heavenlyEnhancement';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium+',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        deepenShadows,
        chillingRadiance,
        sunStrike,
        lunarChill,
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
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
  ],
};
