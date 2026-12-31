import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang3Early, ziLiang3MidMonth } from '../ziLiangFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction3Early } from '../interactions/interaction3Early';
import { interaction3Breakthrough } from '../interactions/interaction3Breakthrough';
import { gifts3 } from '../interactions/gifts3';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { changingTidesPlus } from '../../../items/artefacts/changingTides';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';
import { dirtiedBladesInteraction } from '../interactions/dirtiedBladesInteraction';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { surgingFist } from '../../../techniques/fist/3/surgingFist';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';

export const ziLiang3EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang3Early,
  realm: 'qiCondensation',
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
        artefacts: [{ name: changingTidesPlus.name }],
        affinities: {
          fist: 50,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  breakthroughInteraction: interaction3Breakthrough,
  talkInteraction: [interaction3Early, dirtiedBladesInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('qiCondensation', ziLiang3MidMonth),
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
