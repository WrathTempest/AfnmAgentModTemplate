import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  researchCampName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang5LateMonth, ziLiang5Mid } from '../ziLiangFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { dirtiedBladesInteraction } from '../interactions/dirtiedBladesInteraction';
import { interaction5Early } from '../interactions/interaction5Early';
import { gifts5 } from '../interactions/gifts5';
import { mountainStanceCorePlus } from '../../../items/artefacts/mountainStanceCore';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { backstep } from '../../../techniques/fist/2/backstep';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';

export const ziLiang5MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang5Mid,
  realm: 'pillarCreation',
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
          fist: 600,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction5Early, dirtiedBladesInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts5,
  patrolInteraction: [ziLiangPatrolInteraction],
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('pillarCreation', ziLiang5LateMonth),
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
