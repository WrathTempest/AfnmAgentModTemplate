import { EventStep, Quest } from '../../../../types';
import { feitengLakeName } from '../../../locations/locationNames';
import { createFormationTendingMission } from './formationMissionFactory';
import { moHaolangName } from '../moHaolangFlags';
import { formationToken } from '../../../items/tokens/formationToken';
import { advancedRoutingNodes, basicEnhanceNodes, basicRoutingNodes } from './formationNodeGroups';

export const formationPuzzleTwo: EventStep[] = [
  {
    kind: 'text',
    text: `Steam rolls off the lake in unbroken sheets. At the shoreline, the heat presses against your face and the smell of superheated minerals fills the air. ${moHaolangName}'s directions take you east along the bank to where the ground hardens from packed mud to exposed stone.`,
  },
  {
    kind: 'text',
    text: `The channels are cut into the stone shelf at the water's edge, partially submerged. Mineral staining has discoloured the stone around them, and the formation's cuts stand out as lighter lines against the dark build-up. Fog from the lake surface pools in the channels and rises from them in thin threads when the wind drops.`,
  },
  {
    kind: 'text',
    text: `The waters have evidently corroded the formation over time, with many of its constituent channels worn and pitted. Qi still flows, barely, but it clearly needs work to bring it back to full strength.`,
  },
  {
    kind: 'formationPuzzle',
    flagPrefix: 'p2',
    displayName: 'Feiteng Lake Formation',
    layout: `
  .    R  . a9 . L   .
  .    E  . A  . W   .
  L:<  X  . B  . X:> R:>
  .    E  . A  . W   .
  a9:< X  . .  . .   a9:>
  .    E  . .  . .   .
  R:<  X  . B  . X:> L:>
  .    s1 . s7 . s1  .
  `,
    pool: {
      nodes: [...basicRoutingNodes, ...basicEnhanceNodes, ...advancedRoutingNodes],
      glyphs: [],
    },
    winCondition: [
      {
        glyph: 'a9',
        minActivated: 3,
      },
    ],
    success: [
      { kind: 'addItem', item: { name: formationToken.name }, amount: '5' },
      {
        kind: 'text',
        text: `The final glyph hums to life and the formation activates to its full potential. A pulse of power ripples out, passing through you and vanishing to perform its unknown task.`,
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

export const formationTendingMission2: Quest = createFormationTendingMission(
  feitengLakeName,
  'meridianOpening',
  formationPuzzleTwo,
  `"That circuit was part of a larger network. The rest of it is gone, which means it has been running without the maintenance qi it was built to draw on. What you restored will hold for now, but the fault rate will climb. I'm mapping the surviving node sites."`,
);
