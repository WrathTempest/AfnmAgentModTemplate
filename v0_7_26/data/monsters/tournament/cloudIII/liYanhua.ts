import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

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
      techniques: [
        flashStorm,
        emboldeningShroud,
        lingeringSpiritDew,
        gatherClouds,
        supercellCyclone,
      ],
    },
    {
      name: 'attack2',
      techniques: [flashStorm, chokingFog, chokingFog, chokingFog, supercellCyclone],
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
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.qiCondensation,
    },
  ],
};
