import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { chenmaiBell } from '../../../items/artefacts/chenmaiBell';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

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
      techniques: [flashStorm, galeShroud, thunderClap, gatherClouds, supercellCyclone],
    },
    {
      name: 'attack2',
      techniques: [flashStorm, windWall, cracklingShield, lightningStrike, supercellCyclone],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, soothingMist, crushingDownpour, gatherClouds, supercellCyclone],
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
  artefacts: [chenmaiBell],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.qiCondensation,
    },
  ],
};
