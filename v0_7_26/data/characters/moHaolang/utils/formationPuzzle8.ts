import { EventStep, Quest } from '../../../../types';
import { blossomRuin2 } from '../../../locations/coreFormation/blossomRuin2';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import {
  advancedEnhanceNodes,
  advancedRoutingNodes,
  basicEnhanceNodes,
  basicRoutingNodes,
  overpoweredNodes,
} from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleEight: EventStep[] = [
  {
    kind: 'text',
    text: `The outer walls are intact at the west face, the worked stone holding against the sand that has buried the lower courses elsewhere. ${moHaolangName}'s directions take you away from the sealed central door, where the formation arrays are still partially exposed on the surface.`,
  },
  {
    kind: 'text',
    text: `Two distinct glyph layers are visible in this formation's stonework. The lower layer is cut deep with broad strokes and aggressive angles. Above it, a second layer follows the same channels but in finer lines, inscribed over the existing cuts with a lighter hand. The paths match, but the work above reads differently from what is below.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p8',
    displayName: 'Shattered Crucible Ruin Formation',
    layout: `
  .  .  . . a3 . . .  s1:v
  .  #  # . .  . # .  .
  .  a9 . # .  . # a3 .
  .  .  . # .  . # #  .
  .  .  . # .  . . .  .
  #  .  # # #  . # #  #
  a3 .  . . #  . # a9 .
  #  #  . . .  . . #  .
  a9 .  . # a3 . . .  .
  `,
    pool: {
      nodes: [
        ...basicRoutingNodes,
        ...advancedRoutingNodes,
        ...basicEnhanceNodes,
        ...advancedEnhanceNodes,
        ...overpoweredNodes,
      ],
      glyphs: [],
    },
    winCondition: [
      {
        glyph: 'a3',
        minActivated: 4,
      },
      {
        glyph: 'a9',
        minActivated: 3,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `You press the seal into both layers at once. The deep inscriptions dim to a low glow beneath the surface work, and the finer lines above brighten past the broad grooves below. Then, they both begin to shine together as the formation stabilizes.`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: `With a sigh of frustration you get up and leave, the formation still dormant behind you.`,
      },
      { kind: 'exit', preventQuestStepCompletion: true },
    ],
  },
];

export const formationTendingMission8: Quest = createFormationTendingMission(
  blossomRuin2.name,
  'coreFormation',
  formationPuzzleEight,
  `"Blood qi under sustained draw wants to pool. Blossom qi through blood channels wants to overgrow. That formation uses both tendencies against each other so neither can dominate. Building it required someone who understood both schools from the inside."`,
);
