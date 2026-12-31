import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  liangTiaoVillageName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang2Late, ziLiang3EarlyMonth } from '../ziLiangFlags';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction2Early } from '../interactions/interaction2Early';
import { gifts2 } from '../interactions/gifts2';
import { empowerTalismanMap } from '../../../items/talisman/empowerTalisman';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { changingTidesPlus } from '../../../items/artefacts/changingTides';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { createAidBreakthroughInteraction } from '../util/createAidBreakthroughInteraction';
import { meridianCleansingNeedle } from '../../../items/breakthrough/meridianOpening';

export const ziLiang2LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang2Late,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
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
        talismans: [{ name: empowerTalismanMap.meridianOpening.name }],
        artefacts: [{ name: changingTidesPlus.name }],
        affinities: {
          fist: 30,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction2Early],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts2,
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      ziLiang3EarlyMonth,
      `"Hey, {forename}. You want to help me break through? Well, what I need is a bunch of needles. The materials are rather pricey, and you know I can't get into your sect mines myself. So, I would appreciate your help."`,
      [
        {
          item: {
            name: meridianCleansingNeedle.name,
          },
          amount: 10,
        },
      ],
    ),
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
          location: fallingStarObservatoryName,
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
