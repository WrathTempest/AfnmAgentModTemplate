import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { windCutter } from '../../../techniques/cloud/1/windCutter';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [buildingStorm, lightningStrike, windCutter, windCutter],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, thunderClap, soothingMist, windWall],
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
  artefacts: [hundredYearBlade],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.meridianOpening,
    },
  ],
};
