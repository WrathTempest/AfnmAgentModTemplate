import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  liangTiaoVillageName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { ziLiang2LateMonth, ziLiang2Mid } from '../ziLiangFlags';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction2Early } from '../interactions/interaction2Early';
import { gifts2 } from '../interactions/gifts2';
import { empowerTalismanMap } from '../../../items/talisman/empowerTalisman';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { changingTides } from '../../../items/artefacts/changingTides';
import { advancingFist } from '../../../techniques/fist/1/advancingFist';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';

export const ziLiang2MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: ziLiang2Mid,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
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
        talismans: [{ name: empowerTalismanMap.meridianOpening.name }],
        artefacts: [{ name: changingTides.name }],
        affinities: {
          fist: 25,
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
    createMidAidBreakthroughInteraction('meridianOpening', ziLiang2LateMonth),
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
