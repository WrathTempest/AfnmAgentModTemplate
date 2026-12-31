import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { megavolt } from '../../../techniques/cloud/3/megavolt';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { slipstream } from '../../../techniques/cloud/4/slipstream';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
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
  artefacts: [yichanChakrams],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
