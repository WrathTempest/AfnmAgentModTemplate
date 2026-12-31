import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { megavolt } from '../../../techniques/cloud/3/megavolt';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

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
      techniques: [flashStorm, windWall, cracklingShield, gatherClouds, megavolt],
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
  artefacts: [skyfallBowPlus],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
  ],
};
