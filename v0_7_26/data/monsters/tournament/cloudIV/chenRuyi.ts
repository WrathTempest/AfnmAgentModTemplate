import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { megavolt } from '../../../techniques/cloud/3/megavolt';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { slipstream } from '../../../techniques/cloud/4/slipstream';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'coreFormation',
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
        ballLightning,
        cracklingShield,
        buildingStorm,
        emboldeningShroud,
        megavolt,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        flashStorm,
        slipstream,
        cracklingShield,
        buildingStorm,
        lightningStrike,
        megavolt,
      ],
    },
    {
      name: 'setup',
      techniques: [
        bottledStorm,
        emboldeningShroud,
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
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.coreFormation,
    },
  ],
};
