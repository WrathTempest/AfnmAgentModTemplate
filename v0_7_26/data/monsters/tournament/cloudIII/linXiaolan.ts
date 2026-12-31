import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { megavolt } from '../../../techniques/cloud/3/megavolt';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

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
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
