import { EventStep, Quest } from '../../../../types';
import { gateOfSlaughterName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { advancedRoutingNodes, basicRoutingNodes } from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleSeven: EventStep[] = [
  {
    kind: 'text',
    text: `The Gate's artefact-weapon mounts line both walls, maintained and ready. The ground on the outer face is still discoloured from the last wave season, the soil packed hard and stained dark. ${moHaolangName}'s directions take you to the inner wall, away from the exterior defenses.`,
  },
  {
    kind: 'text',
    text: `The formation is set into the inner wall above eye level, worked into the structural stone of the gate rather than added after. Three distinct carving styles are visible in the formation's stonework. One set of glyphs favors sharp angles and decisive strokes. Another uses flowing compound lines. The third relies on geometric repetition. Reading the stone, you get the sense of three separate builders who kept entirely to their own work.`,
  },

  {
    kind: 'formationPuzzle',
    flagPrefix: 'p7',
    displayName: 'Gate of Slaughter Formation',
    layout: `
  s3:> .   .   . . a7 . .  #
  .    .   .   . . .  . #  .
  .    .   .   . . #  # #  .
  #    #   .   . . .  . .  .
  .    .   #   . . .  . .  .
  .    .   .   . . .  . .  .
  .    M:v .   # . .  . .  .
  H:v  a9  G:v # . .  . a5 .
  .    .   #   . . .  . .  s9
  `,
    pool: { nodes: [...basicRoutingNodes, ...advancedRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'a5',
        minActivated: 1,
      },
      {
        glyph: 'a7',
        minActivated: 1,
      },
      {
        glyph: 'a9',
        minActivated: 1,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `You press the final seal into the formation and step back. The dominant channels dim to match the locked two, and all three sets of glyphs settle to the same brightness. Then, with a pulse, they all light as one.`,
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

export const formationTendingMission7: Quest = createFormationTendingMission(
  gateOfSlaughterName,
  'coreFormation',
  formationPuzzleSeven,
  `"Three schools, one formation. The places where they stopped trusting each other are visible in the glyph work. The Fist and Blood sections use entirely different notation conventions. The stitching between them works, but no one working on it was in agreement."`,
);
