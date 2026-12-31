import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { suppressingGale } from '../../../techniques/cloud/2/suppressingGale';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { hurricaneFury } from '../../../techniques/cloud/3/hurricaneFury';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { risingGale } from '../../../techniques/cloud/3/risingGale';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { greaterCloudTalismanPlusIII } from '../../../items/talisman/cloudTalisman';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Gian',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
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
      techniques: [flashStorm, galeShroud, suppressingGale, risingGale, supercellCyclone],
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
  talismans: [greaterCloudTalismanPlusIII],
  artefacts: [yichanCenser],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
};
