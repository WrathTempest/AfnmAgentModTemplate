import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { suppressingGale } from '../../../techniques/cloud/2/suppressingGale';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { hurricaneFury } from '../../../techniques/cloud/3/hurricaneFury';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { risingGale } from '../../../techniques/cloud/3/risingGale';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { howlingWall } from '../../../techniques/cloud/4/howlingWall';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [flashStorm, risingGale, galeShroud, gatherClouds, suppressingGale, howlingWall],
    },
    {
      name: 'attack2',
      techniques: [hurricaneFury, risingGale, windCutter, windCutter, windCutter, howlingWall],
    },
    {
      name: 'setup',
      techniques: [
        bottledStorm,
        galeShroud,
        suppressingGale,
        windCutter,
        gatherClouds,
        howlingWall,
      ],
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
