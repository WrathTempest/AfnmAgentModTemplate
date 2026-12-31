import { EventStep, Quest } from '../../../../types';
import { valleyOfHungrySoulsName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { advancedRoutingNodes, basicRoutingNodes } from './formationNodeGroups';
import { formationToken } from '../../../items/tokens/formationToken';

export const formationPuzzleFour: EventStep[] = [
  {
    kind: 'text',
    text: `The cliff walls are thick with tomb facades, sealed doors dark with age. The qi in the air is necrotic enough to coat the back of the throat. ${moHaolangName}'s directions take you past the newer sections to the oldest quarter of the valley, where the families who built here are long gone.`,
  },
  {
    kind: 'text',
    text: `The stone here is blackened in arcing patterns that radiate outward from a great formation's anchor points. Oxidized stains fill the carved channels, so deep in the stone that they have become part of its colour. The channels branch and rebranch in tight, veined patterns, red-brown where the stain is deepest. A corroded metal stake is driven into the stone at the formation's edge with a number barely legible on its face, worn almost flat.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p4',
    displayName: 'Valley of Hungry Souls Formation',
    layout: `
  .  a1 a1 a1 a1 a1 a1 a1 .
  a1 .  .  .  F  .  .  .  a1
  a1 .  .  F  .  F  .  .  a1
  a1 .  F  .  .  .  F  .  a1
  a1 F  .  .  .  .  .  F  a1
  .  .  .  .  .  .  .  .  .
  .  .  .  .  .  .  .  .  .
  .  .  .  .  .  .  .  .  .
  .  .  .  .  s9 .  .  .  .
  `,
    pool: { nodes: [...basicRoutingNodes, ...advancedRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'a1',
        minActivated: 15,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `One final touch and the formation hums to life. The channels run clear from basin to rim without any residue catching the light. The glyph at the base holds steady light, the crack sealed with no distortion in the stone around it.`,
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

export const formationTendingMission4: Quest = createFormationTendingMission(
  valleyOfHungrySoulsName,
  'qiCondensation',
  formationPuzzleFour,
  `"Ru Gong built for speed, for practitioners who couldn't afford to be careful. The blood routing in that net uses techniques the current school stopped teaching after the wars that needed them ended. The formation accepted a modern repair anyway."`,
);
