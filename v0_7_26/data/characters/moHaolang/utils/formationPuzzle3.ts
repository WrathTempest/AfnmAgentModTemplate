import { EventStep, Quest } from '../../../../types';
import { gaoyuPlateauName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { advancedRoutingNodes, basicRoutingNodes } from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleThree: EventStep[] = [
  {
    kind: 'text',
    text: `The updrafts off the plateau face are strong enough to make approaching the edge difficult. Beasts ride the thermals overhead in fixed circles, and the qi here is dense and charged in a way that puts your body on edge. ${moHaolangName}'s directions take you to the eastern face.`,
  },
  {
    kind: 'text',
    text: `Here channels are cut into the plateau stone, running from the cliff edge inward across the flat surface. Metal brackets bolt into the stone at twelve angles, each one fitted with a curved inner channel sized to grip a weapon handle. A socket sits open in the center glyph, but a weapon shard is jammed in at an angle, driven hard enough to crack the stone around the socket edges.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p3',
    displayName: 'Gaoyu Plateau Formation',
    layout: `
  s9:v . . .   .   .   . . .
  .    . . #   .   .   . . .
  .    . . #   .   #   . . .
  .    . # a4  T:v a4  # . .
  .    . . T:> .   T:< . . .
  .    . # a4  T   a4  # . .
  .    . . #   .   #   . . .
  .    # . .   .   .   . # .
  .    # . .   .   .   . . .
  `,
    pool: { nodes: [...basicRoutingNodes, ...advancedRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'a4',
        minActivated: 4,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `You press the final glyph into the socket and it holds. The vibration drops to nothing and the brackets go still, the humming replaced by a silence so sudden your ears ring.`,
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

export const formationTendingMission3: Quest = createFormationTendingMission(
  gaoyuPlateauName,
  'meridianOpening',
  formationPuzzleThree,
  `"The scaffold produces stress fractures by design. The pattern records how the formation has been running. Repair it wrong and you erase that. The current Weapon school doesn't teach this. You were reading the structure or you were lucky."`,
);
