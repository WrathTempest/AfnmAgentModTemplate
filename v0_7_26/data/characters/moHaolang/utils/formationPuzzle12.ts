import { EventStep, Quest } from '../../../../types';
import { formationToken } from '../../../items/tokens/formationToken';
import { blossomRuin2 } from '../../../locations/coreFormation/blossomRuin2';
import { createFormationTendingMission } from './formationMissionFactory';
import { basicRoutingNodes } from './formationNodeGroups';

export const formationPuzzleTwelve: EventStep[] = [
  {
    kind: 'text',
    text: `The complex rises from the desert in massive blocks of pale stone, its outer walls carved top to bottom with glyph work, the stone weathered and pale, the channels between the glyphs carrying a faint glow. Two rings of channels run through the structure: an outer set tracing the full perimeter of the walls and floor, an inner set converging inward through the central chamber toward a sealed door at the far end.`,
  },
  {
    kind: 'text',
    text: `At the center of the chamber, the sealed door's stone is smooth at the base where the inner channels terminate, polished by centuries of sustained field contact. There is a sealing barrier, but you can walk closer than the structure seems built to allow. The pressure that should stop you at the threshold is present but thin.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p12',
    displayName: 'Shattered Crucible Ruin Formation',
    layout: `
  R  .   .   .   . .   .   .   R:>
  .  R   .   .   . .   .   R:> .
  .  .   R   .   . .   R:> .   .
  .  .   .   R   . R:> .   .   .
  .  .   .   .   . .   .   .   .
  .  .   .   .   # a6  .   .   .
  .  .   .   G:< . .   G:v .   .
  .  .   R:< .   . .   .   R:v .
  s1 R:< .   .   . .   .   .   G:v
  `,
    pool: { nodes: [...basicRoutingNodes], glyphs: [] },
    winCondition: [
      {
        glyph: 'a6',
        minActivated: 1,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `You press the seal into and power surged through the formation. In an instant, you are flung back, tumbling out the doorway and into the sand.`,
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

export const formationTendingMission12: Quest = createFormationTendingMission(
  blossomRuin2.name,
  'pillarCreation',
  formationPuzzleTwelve,
  `"Six schools, no design document, no single architect. The formation is only legible if you can read all six notations. I have spent two years trying to understand why it holds together. The shared intent was precise enough to constrain what each section could do. That was the design."`,
);
