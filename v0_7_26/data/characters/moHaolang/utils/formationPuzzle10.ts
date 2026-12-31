import { EventStep, Quest } from '../../../../types';
import { fallingStarObservatoryName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { basicEnhanceNodes, basicRoutingNodes } from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleTen: EventStep[] = [
  {
    kind: 'text',
    text: `The observation decks are occupied when you arrive. Practitioners and scholars track the sky through mounted lenses, recording positions into log-books open on the railings. ${moHaolangName}'s directions take you past the main structure and down a stone stairway on the north face, to a lower tier where the original foundations are exposed.`,
  },
  {
    kind: 'text',
    text: `The carved channels here run through bedrock, not dressed stone. The glyph forms do not match anything you have seen. Not archaic versions of known schools, not obscured by damage. The system is entirely different, carved into stone that is denser and darker than the surrounding rock, with fossilized beast remains pressed flat in a ring at the formation's edge.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p10',
    displayName: 'Falling Star Observatory Formation',
    layout: `
  #    #  #  # a2 # #  #  #
  #    #  a2 . .  . a2 #  #
  #    a2 .  . .  . .  a2 #
  #    .  .  . .  . .  .  #
  s3:> .  .  . .  . .  .  a2
  #    .  .  . .  . .  .  #
  #    a2 .  . .  . .  a2 #
  #    #  a2 . .  . a2 #  #
  #    #  #  # a2 # #  #  #
  `,
    pool: { nodes: [...basicRoutingNodes, ...basicEnhanceNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'a2',
        minActivated: 11,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `As the ring comes to life you feel a surge of energy pulse out of the formation and into the heavens. Shocked murmurs runs through the crowd as they witness the distant stars shift slightly, as if suddenly viewed through a new lens.`,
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

export const formationTendingMission10: Quest = createFormationTendingMission(
  fallingStarObservatoryName,
  'pillarCreation',
  formationPuzzleTen,
  `"That glyph system predates all six schools. Before the progenitors established their separate notations, formation work ran on a common language. No school curriculum teaches it. You were reading the structural logic."`,
);
