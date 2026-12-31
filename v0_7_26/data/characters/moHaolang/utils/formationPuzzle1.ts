import { EventStep, Quest } from '../../../../types';
import { firstMountainName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { formationToken } from '../../../items/tokens/formationToken';
import { advancedRoutingNodes, basicRoutingNodes } from './formationNodeGroups';

export const formationPuzzleOne: EventStep[] = [
  {
    kind: 'text',
    text: `The path to First Mountain rises through the lower sect grounds before the maintained trails give way to bare stone. ${moHaolangName}'s directions take you off the marked routes and along the cliff face, to a section where the rock is vertical and exposed.`,
  },
  {
    kind: 'text',
    text: `The formation is carved straight into the cliff face. The grooves are deep and even, cut at a height that would put the carver's hands level with their chest. Four grooves run from the outer edge to the center, each one carved with a different animal: an ox braced low against the stone, a dragon coiled inward, a crane mid-step, a tiger lunging outward.`,
  },
  {
    kind: 'text',
    text: `All four grooves still carry light, cycling in slow rotation, but weaker than the depth of the carving suggests they should. Where the four should meet at the center, the stone is burned smooth and featureless. The light flows inward and has nowhere to go, and the rock around the burned patch is hot enough that you can feel it two handspans from the wall.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p1',
    displayName: 'First Mountain Formation',
    layout: `
  .    . . s1:v . . .
  .    . . .    . . .
  .    . . .    . . .
  s1:> . . a6   . . s1:<
  .    . . .    . . .
  .    . . .    . . .
  .    . . s1   . . .
  `,
    pool: { nodes: [...basicRoutingNodes, ...advancedRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'a6',
        minActivated: 1,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '9' },
      {
        kind: 'text',
        text: `You feel the change under your hand before you see it. The light from all four grooves flows into the center and passes through instead of building, and the last of the heat drains out of the stone. The ox, the dragon, the crane, the tiger, all four running clean through the glyph and out the other side.`,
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

export const formationTendingMission1: Quest = createFormationTendingMission(
  firstMountainName,
  'meridianOpening',
  formationPuzzleOne,
  `"Ying Meihua built the repair guide into the formation. The animal sequences are maintenance notation, written in Fist body language. She knew written records wouldn't last. Everything else she documented is gone. That one survived because it was cut into stone."`,
);
