import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'blast',
      techniques: [buildingStorm, lightningStrike, lightningStrike],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, windCutter, soothingMist],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'blast',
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
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.bodyForging,
    },
  ],
};
