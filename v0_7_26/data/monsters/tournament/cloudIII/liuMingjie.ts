import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { megavolt } from '../../../techniques/cloud/3/megavolt';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Gian',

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
      techniques: [flashStorm, galeShroud, thunderClap, gatherClouds, megavolt],
    },
    {
      name: 'attack2',
      techniques: [flashStorm, windWall, cracklingShield, gatherClouds, megavolt],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, soothingMist, crushingDownpour, gatherClouds, megavolt],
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
  artefacts: [skyfallBow],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
