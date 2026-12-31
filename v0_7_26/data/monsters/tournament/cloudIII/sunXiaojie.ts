import { genericWoman4 } from '../../../characters/generic/genericWoman4';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { suppressingGale } from '../../../techniques/cloud/2/suppressingGale';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { hurricaneFury } from '../../../techniques/cloud/3/hurricaneFury';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { risingGale } from '../../../techniques/cloud/3/risingGale';
import { greaterCloudTalismanPlusIII } from '../../../items/talisman/cloudTalisman';

export const sunXiaojie: EnemyEntity = {
  ...genericWoman4,
  name: 'Sun Xiaojie',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [hurricaneFury, windWall, windCutter, windCutter, windCutter],
    },
    {
      name: 'attack2',
      techniques: [flashStorm, galeShroud, suppressingGale, risingGale, risingGale],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, soothingMist, crushingDownpour, gatherClouds, gatherClouds],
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
  artefacts: [skyfallBowPlus],
  talismans: [greaterCloudTalismanPlusIII],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
};
