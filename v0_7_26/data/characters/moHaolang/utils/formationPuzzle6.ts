import { EventStep, Quest } from '../../../../types';
import { tombOfLuBuLinName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { advancedRoutingNodes, basicRoutingNodes, overpoweredNodes } from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleSix: EventStep[] = [
  {
    kind: 'text',
    text: `The outer grounds of the Tomb are busy as always, cultivators moving between entrance pavilions and the Mystical Region access points. ${moHaolangName}'s key opens a side passage behind a maintenance alcove off the eastern approach road, away from the main traffic.`,
  },
  {
    kind: 'text',
    text: `The passage leads to a section of the outer foundation wall that predates the visible tomb architecture by a wide margin. The formation here runs along the interior face of this older stone. The notation style is unlike anything found in the Mystical Regions, and the scale of the channels is larger. Fog rises from the base of the wall in thin threads through the channel cuts.`,
  },
  {
    kind: 'text',
    text: `The years have not been kind to it, however. Much of its surface is worn and pitted, and the formation is currently cold and inert. It will take significant work to get it running again.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p6',
    displayName: 'Tomb of Lu Bu Lin Formation',
    layout: `
  .    .  a9 .  a9 L   .
  .    .  .  .  .  W   .
  .    .  .  B  .  X:> R:>
  .    E  .  A  .  W   .
  a9:> X  .  .  .  .   a9:>
  .    E  .  .  .  .   .
  R:<  X  .  B  .  X:> L:>
  .    s1 .  s7 .  s1  .
  `,
    pool: {
      nodes: [...basicRoutingNodes, ...advancedRoutingNodes, ...overpoweredNodes],
      glyphs: [],
    },
    winCondition: [
      {
        glyph: 'a9',
        minActivated: 4,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `You check the east channels against the carved diagram, then the west. Both carry the same light, matching the depths the engraved numbers mark. Then, with a thrum and a burst of light the formation activates.`,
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

export const formationTendingMission6: Quest = createFormationTendingMission(
  tombOfLuBuLinName,
  'qiCondensation',
  formationPuzzleSix,
  `"Every calibration standard in the major celestial observatories of this region traces back to that formation. Lu Bu Lin built it as the root of a calibration tree. The documentation is gone and the attribution went with it. The calibrations are still accurate."`,
);
