import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  crystalShoreName,
  liangTiaoVillageName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang2Early, ziLiang2MidMonth } from '../ziLiangFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction2Early } from '../interactions/interaction2Early';
import { interaction2Breakthrough } from '../interactions/interaction2Breakthrough';
import { gifts2 } from '../interactions/gifts2';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { empowerTalismanMap } from '../../../items/talisman/empowerTalisman';
import { shroudedForestWandPlus } from '../../../items/artefacts/shroudedForestWand';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';

export const ziLiang2EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang2Early,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'veryhard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [advancingFist, visualiseSuccess, rippleFist, rippleFist],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: empowerTalismanMap.bodyForging.name }],
        artefacts: [{ name: shroudedForestWandPlus.name }],
        affinities: {
          fist: 20,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  breakthroughInteraction: interaction2Breakthrough,
  talkInteraction: [interaction2Early],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts2,
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('meridianOpening', ziLiang2MidMonth),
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
          location: crystalShoreName,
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
  mount: transportSwordMap.meridianOpening,
};
