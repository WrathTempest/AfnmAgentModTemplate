import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { megavolt } from '../../../techniques/cloud/3/megavolt';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { slipstream } from '../../../techniques/cloud/4/slipstream';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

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
      techniques: [flashStorm, ballLightning, cracklingShield, buildingStorm, galeShroud, megavolt],
    },
    {
      name: 'attack2',
      techniques: [flashStorm, slipstream, cracklingShield, buildingStorm, chokingFog, megavolt],
    },
    {
      name: 'setup',
      techniques: [
        bottledStorm,
        lingeringSpiritDew,
        galeShroud,
        crushingDownpour,
        gatherClouds,
        megavolt,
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
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
