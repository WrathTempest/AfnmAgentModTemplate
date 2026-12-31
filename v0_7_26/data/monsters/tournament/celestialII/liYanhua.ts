import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { middayRejuvenation } from '../../../techniques/celestial/2/middayRejuvenation';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [sunrise, middayRejuvenation, moonStrike, eclipticBlast],
    },
    {
      name: 'setup',
      techniques: [sunrise, intensifyLight, moonrise, deepenShadows],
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
      pill: regenPillPlusMap.meridianOpening,
    },
  ],
};
