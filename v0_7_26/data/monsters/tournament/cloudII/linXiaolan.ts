import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [buildingStorm, lingeringSpiritDew, ballLightning, cracklingShield],
    },
    {
      name: 'attack2',
      techniques: [buildingStorm, lightningStrike, thunderClap, windCutter],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, thunderClap, soothingMist, windWall],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
  ],
};
