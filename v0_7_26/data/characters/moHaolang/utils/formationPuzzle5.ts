import { EventStep, Quest } from '../../../../types';
import { jingdiRiseName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { formationToken } from '../../../items/tokens/formationToken';
import { basicRoutingNodes } from './formationNodeGroups';

export const formationPuzzleFive: EventStep[] = [
  {
    kind: 'text',
    text: `The path up the Rise cuts through a gap between two cliff faces before the slope opens up. Wind channels through the gap hard enough to pull at your sleeves. ${moHaolangName}'s directions take you to a natural bowl set back into the rock face, concealed by the shape of the cliff.`,
  },
  {
    kind: 'text',
    text: `The formation occupies the floor of the bowl, its channels cut around a central anchor stone worn smooth by weather and long handling. The carving is old enough that the edges have softened, the geometry still readable but imprecise. The central socket is partially blocked, a mineral deposit that has narrowed the channel over decades until the flow is running well below what the formation needs.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p5',
    displayName: 'Jingdi Rise Formation',
    layout: `
  # . .   . s2:v . .   . #
  . . .   . .    . .   . .
  . . N:v . .    . N:v . .
  . . .   # .    # .   . .
  . . .   . a9   . .   . .
  . . .   # .    # .   . .
  . . N   . .    . N   . .
  . . .   . .    . .   . .
  # . .   . .    . .   . #
  `,
    pool: { nodes: [...basicRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'a9',
        minActivated: 1,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `One final touch and the formation hums to life, sending a translucent wave out into the surrounding air. For a moment nothing happens, then the winds start to die down and the sun peaks out from behind the clouds.`,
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

export const formationTendingMission5: Quest = createFormationTendingMission(
  jingdiRiseName,
  'qiCondensation',
  formationPuzzleFive,
  `"Diao Gian was the only progenitor who built for practitioners outside the schools. One channel, atmospheric qi, no specialist training required. The others called it a limitation. The formation is still repairable by someone who just showed up at the location. That answered the question."`,
);
