import { EventStep, Quest } from '../../../../types';
import { clockworkForgeRuinsName, puppetFoundryName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { advancedRoutingNodes, basicRoutingNodes } from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleNine: EventStep[] = [
  { kind: 'location', location: puppetFoundryName },
  {
    kind: 'text',
    text: `Inside, the air is cool after the desert heat and smells of old machine oil and something mineral and sharp. The mechanisms are mostly still, but some still cycle on long intervals, the sound of gears grinding through the dark in the upper chambers. ${moHaolangName}'s directions take you past the rows of dormant puppets, deeper into the factory.`,
  },
  {
    kind: 'text',
    text: `The formation is set into the floor of the central production chamber, its channels running between the anchor points of the main mechanisms. A metal framework is anchored into the stone: brackets, support rods, channel guides, all weathered to a deep rust-brown. A rectangular socket sits at the center, smooth-edged and empty, sized as though the bracket arrangement was built around it. Beside the metal, celestial glyphs are inscribed into the stone in a different style, precise star-position notation cut with a lighter hand. The stone carving shows less weathering than the metalwork, suggesting it was added later, by a different hand.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p9',
    displayName: 'Clockwork Forge Ruins Formation',
    layout: `
  .    o3 . . s3:v . . o3 .
  o3:< W  . . .    . . E  o3:>
  .    P  . . .    . . P  .
  o3:< W  . . .    . . E  o3:>
  .    P  . . .    . . P  .
  o3:< W  . . .    . . E  o3:>
  .    P  . . .    . . P  .
  o3:< W  . . .    . . E  o3:>
  .    .  . . .    . . .  .
  `,
    pool: { nodes: [...basicRoutingNodes, ...advancedRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'o3',
        minActivated: 10,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `You press the glyph into the socket and feel it click into place through the stone. The framework dims as the star-glyphs brighten, the heat draining out of the metal and into the carved notation beside it. A low hum comes up through the floor as the mechanisms begin to move in harmony.`,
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

export const formationTendingMission9: Quest = createFormationTendingMission(
  clockworkForgeRuinsName,
  'coreFormation',
  formationPuzzleNine,
  `"Weapon and Celestial qi don't share a natural period. The overlap is brief, once per full cycle. Practitioners who have forced synchronization have damaged the structure every time. You read the cycles correctly."`,
);
