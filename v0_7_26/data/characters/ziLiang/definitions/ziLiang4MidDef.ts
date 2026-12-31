import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  gateOfSlaughterName,
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  researchCampName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang4LateMonth, ziLiang4Mid } from '../ziLiangFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { skyfallBowIV } from '../../../items/artefacts/skyfallBow';

import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { interaction4Early } from '../interactions/interaction4Early';
import { gifts4 } from '../interactions/gifts4';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';
import { dirtiedBladesInteraction } from '../interactions/dirtiedBladesInteraction';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';

export const ziLiang4MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang4Mid,
  realm: 'coreFormation',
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
              sealMeridian,
              advancingFist,
              rippleFist,
              surgingFist,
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
        talismans: [{ name: shieldTalismanMap.coreFormation.name }],
        artefacts: [{ name: skyfallBowIV.name }],
        affinities: {
          fist: 300,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction4Early, dirtiedBladesInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts4,
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('coreFormation', ziLiang4LateMonth),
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
          location: gateOfSlaughterName,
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
  mount: transportSwordMap.coreFormation,
};
