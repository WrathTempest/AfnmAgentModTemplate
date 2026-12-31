import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { yichanCenser } from '../../../items/artefacts/yichanCenser';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { megavolt } from '../../../techniques/cloud/3/megavolt';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [flashStorm, galeShroud, thunderClap, gatherClouds, megavolt],
    },
    {
      name: 'attack2',
      techniques: [flashStorm, windWall, ballLightning, gatherClouds, megavolt],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, windWall, ballLightning, gatherClouds, megavolt],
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
  artefacts: [yichanCenser],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
};
