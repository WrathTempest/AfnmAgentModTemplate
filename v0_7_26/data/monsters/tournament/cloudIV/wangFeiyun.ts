import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { suppressingGale } from '../../../techniques/cloud/2/suppressingGale';
import { hurricaneFury } from '../../../techniques/cloud/3/hurricaneFury';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { risingGale } from '../../../techniques/cloud/3/risingGale';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { howlingWall } from '../../../techniques/cloud/4/howlingWall';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Gian',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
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
      techniques: [hurricaneFury, risingGale, windWall, windCutter, windCutter, howlingWall],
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
  artefacts: [yichanChakrams],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
  ],
};
