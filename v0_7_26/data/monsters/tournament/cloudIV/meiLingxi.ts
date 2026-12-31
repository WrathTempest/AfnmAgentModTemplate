import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { suppressingGale } from '../../../techniques/cloud/2/suppressingGale';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { howlingWall } from '../../../techniques/cloud/4/howlingWall';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { hurricaneFury } from '../../../techniques/cloud/3/hurricaneFury';
import { risingGale } from '../../../techniques/cloud/3/risingGale';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [flashStorm, risingGale, galeShroud, gatherClouds, windCutter, howlingWall],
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
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
  ],
};
