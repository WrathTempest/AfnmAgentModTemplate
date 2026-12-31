import { EventStep, Quest } from '../../../../types';
import { shenTianCourtName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { advancedRoutingNodes, basicRoutingNodes } from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleEleven: EventStep[] = [
  {
    kind: 'text',
    text: `Shen Tian Court floats with its usual stillness, the rainbow bridges between islands carrying steady foot traffic. ${moHaolangName}'s directions take you to one of the smaller outer islands, accessible from the main court but rarely used by the cultivators working the central pavilions.`,
  },
  {
    kind: 'text',
    text: `A section of the island's paving has been removed and stacked to one side, exposing the formation beneath. The channels here are carved in three distinct styles all stacked atop one another. Each style ends at a clear boundary and the next picks up from the outside edge. Evidently the result of eons of tinkering by different cultivators, each adding their own layer onto what was there before.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p11',
    displayName: 'Shen Tian Court Formation',
    layout: `
  .    . . . . . . . o3:>
  .    E . . . . . . o3:>
  #    . # # # # # # #
  .    . . . . . . . .
  o5:< . . . . . . W .
  #    # # # # # # . #
  .    . . . . . . . .
  s3:> . . . . . . . .
  `,
    pool: { nodes: [...basicRoutingNodes, ...advancedRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'o3',
        minActivated: 2,
      },
      {
        glyph: 'o5',
        minActivated: 1,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `As the final layer activates the channels settle to a steady glow. The formation is stable, but the three distinct styles remain visible in the stonework. The tinkering of countless cultivators over the ages has left its mark on this formation, and it will never be perfectly smooth again.`,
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

export const formationTendingMission11: Quest = createFormationTendingMission(
  shenTianCourtName,
  'pillarCreation',
  formationPuzzleEleven,
  `"The three schools disagreed on the circuit closure and left it running on a temporary feed while the question was unresolved. The resolution never came. There are margin notes in three different hands that still don't agree. Whatever the finished design was meant to be, none of the people who knew are still alive."`,
);
