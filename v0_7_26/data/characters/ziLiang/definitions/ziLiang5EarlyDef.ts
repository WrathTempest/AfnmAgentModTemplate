import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  researchCampName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang5Early, ziLiang5MidMonth } from '../ziLiangFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { dirtiedBladesInteraction } from '../interactions/dirtiedBladesInteraction';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';
import { interaction5Early } from '../interactions/interaction5Early';
import { interaction5Breakthrough } from '../interactions/interaction5Breakthrough';
import { gifts5 } from '../interactions/gifts5';
import { mountainStanceCorePlus } from '../../../items/artefacts/mountainStanceCore';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { backstep } from '../../../techniques/fist/2/backstep';

export const ziLiang5EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang5Early,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [
              dragonInfusion,
              advancingFist,
              backstep,
              rippleFist,
              surgingFist,
              rippleFist,
              surgingFist,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: shieldTalismanMap.pillarCreation.name }],
        artefacts: [{ name: mountainStanceCorePlus.name }],
        affinities: {
          fist: 500,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  breakthroughInteraction: interaction5Breakthrough,
  talkInteraction: [interaction5Early, dirtiedBladesInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts5,
  patrolInteraction: [ziLiangPatrolInteraction],
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('pillarCreation', ziLiang5MidMonth),
  ],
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
          location: researchCampName,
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
  mount: transportSwordMap.pillarCreation,
};
