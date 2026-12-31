import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  liangTiaoVillageName,
  xiDianOutpostName,
  crystalShoreName,
} from '../../../locations/locationNames';
import { ziLiang2EarlyMonth } from '../ziLiangFlags';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction1Early } from '../interactions/interaction1Early';
import { fleshAnnihalationPill } from '../../../items/breakthrough/bodyForgingPill';
import { gifts1 } from '../interactions/gifts1';
import { empowerTalismanMap } from '../../../items/talisman/empowerTalisman';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { ziLiangPatrolInteraction } from '../interactions/patrolInteraction';
import { tutorialCompleteMonth } from '../../../quests/questFlags';
import { shroudedForestWandPlus } from '../../../items/artefacts/shroudedForestWand';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { createAidBreakthroughInteraction } from '../util/createAidBreakthroughInteraction';

export const ziLiang1LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: `(month - ${tutorialCompleteMonth}) >= 1`, //Change this when the tournaments are added
  realm: 'bodyForging',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'veryhard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [sealMeridian, rippleFist, rippleFist],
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
          fist: 15,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction1Early],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts1,
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      ziLiang2EarlyMonth,
      `"Hey, {forename}. You want to help me break through? I've managed two forgings and saved up the infusion reagent for my third. I still need a <itm>${fleshAnnihalationPill.name}</itm> for that last forging. The cost I've been quoted by other crafters... It's just too much. I can't afford it. I need your help."`,
      [
        {
          item: {
            name: fleshAnnihalationPill.name,
          },
          amount: 1,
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
          location: liangTiaoVillageName,
          duration: { min: 1, max: 1 },
        },
        {
          location: crystalShoreName,
          duration: { min: 1, max: 1 },
        },
        {
          location: xiDianOutpostName,
          duration: { min: 1, max: 1 },
        },
      ],
    },
  ],
  mount: transportSwordMap.bodyForging,
};
