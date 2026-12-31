import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang3LateMonth, ziLiang3Mid } from '../ziLiangFlags';

import { sparInteraction } from '../interactions/sparInteraction';
import { interaction3Early } from '../interactions/interaction3Early';
import { gifts3 } from '../interactions/gifts3';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';
import { dirtiedBladesInteraction } from '../interactions/dirtiedBladesInteraction';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';

export const ziLiang3MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang3Mid,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [dragonInfusion, advancingFist, rippleFist, surgingFist, surgingFist],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: shieldTalismanMap.qiCondensation.name }],
        artefacts: [{ name: skyfallBow.name }],
        affinities: {
          fist: 80,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction3Early, dirtiedBladesInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('qiCondensation', ziLiang3LateMonth),
  ],
  patrolInteraction: [ziLiangPatrolInteraction],
  encounters: [],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: xiDianOutpostName,
          duration: { min: 1, max: 1 },
        },
        {
          location: liangTiaoVillageName,
          duration: { min: 1, max: 1 },
        },
        {
          location: xiDianOutpostName,
          duration: { min: 1, max: 1 },
        },
        {
          location: jiaoRestStopName,
          duration: { min: 1, max: 1 },
        },
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 1 },
        },
        {
          location: jiaoRestStopName,
          duration: { min: 1, max: 1 },
        },
        {
          location: xiDianOutpostName,
          duration: { min: 1, max: 1 },
        },
      ],
    },
    {
      kind: 'random',
      condition: 'month == 11',
      locations: [
        {
          location: xiDianOutpostName,
          duration: { min: 1, max: 1 },
        },
        {
          location: liangTiaoVillageName,
          duration: { min: 1, max: 1 },
        },
      ],
    },
  ],
  mount: transportSwordMap.qiCondensation,
};
