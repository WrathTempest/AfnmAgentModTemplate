import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { windCutter } from '../../../techniques/cloud/1/windCutter';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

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
      techniques: [gatherClouds, lightningStrike, windCutter],
    },
    {
      name: 'setup1',
      techniques: [gatherClouds, thunderClap, soothingMist],
    },
    {
      name: 'setup2',
      techniques: [gatherClouds, windWall, windWall],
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
      stance: 'setup1',
      condition: '1',
    },
    {
      kind: 'single',
      stance: 'setup2',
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
