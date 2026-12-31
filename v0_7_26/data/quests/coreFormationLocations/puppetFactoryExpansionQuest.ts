import { EventStep, FormationPuzzleStep, Quest } from '../../../types';
import { clockworkForgeRuinsName, puppetFoundryName } from '../../locations/locationNames';

export const puppetFactoryExpansionDiscovered = 'puppetFactoryExpansionDiscovered';
export const puppetFactoryExpansionCompleted = 'puppetFactoryExpansionCompleted';

// The original 5-by-4 console sits at (3, 3), with three tiles on every side.
// Its three sources feed a connected, symmetric extension. All 16 output
// glyphs are fixed; the intended solution occupies 78 of the 110 cells.
export const puppetFactoryExpansionPuzzle: FormationPuzzleStep = {
  kind: 'formationPuzzle',
  flagPrefix: 'puppetFactoryExpansionFormation',
  displayName: 'Power Console: Beyond the Original Design',
  layout: `
    .     .     .     .     .     .     .     .     .     .     .
    .     .     .     .     o5:<  .     o5:>  .     .     .     .
    .     .     .     .     .     .     .     .     .     .     .
    .     .     .     .     o2    o5    o2    .     .     .     .
    .     .     .     .     .     .     .     .     .     .     .
    .     .     o4    o3:<  .     .     .     o3:>  o4    .     .
    .     .     .     o4:>  s2    s5    s2    o4:<  .     .     .
    .     .     .     .     .     .     .     .     .     .     .
    .     .     .     .     .     .     .     .     .     .     .
    o7:v  .     o3:v  .     .     o9:v  .     .     o3:v  .     o7:v
  `,
  pool: {
    nodes: [
      { nodeId: 'pivotHalve', count: 5 },
      { nodeId: 'splitThree', count: 9 },
      { nodeId: 'enhanceRight', count: 9 },
      { nodeId: 'enhanceLeft', count: 9 },
      { nodeId: 'mergeThree', count: 5 },
      { nodeId: 'flatForwardHigh', count: 4 },
      { nodeId: 'splitTwo', count: 5 },
      { nodeId: 'addOne', count: 3 },
      { nodeId: 'forkAsymmetricLeft', count: 5 },
      { nodeId: 'mergeCornerLeft', count: 5 },
      { nodeId: 'forkRight', count: 5 },
      { nodeId: 'splitTwoFull', count: 3 },
      { nodeId: 'crossEnhance', count: 3 },
      { nodeId: 'turnLeft', count: 5 },
      { nodeId: 'forkAsymmetricRight', count: 5 },
      { nodeId: 'mergeCornerRight', count: 5 },
      { nodeId: 'forkLeft', count: 5 },
      { nodeId: 'turnRight', count: 5 },
      { nodeId: 'mergeTo5', count: 5 },
      { nodeId: 'mergeOpposite', count: 5 },
    ],
    glyphs: [],
  },
  winCondition: [
    { glyph: 'o2', minActivated: 2 },
    { glyph: 'o3', minActivated: 4 },
    { glyph: 'o4', minActivated: 4 },
    { glyph: 'o5', minActivated: 3 },
    { glyph: 'o7', minActivated: 2 },
    { glyph: 'o9', minActivated: 1 },
  ],
  success: [
    {
      kind: 'text',
      text: 'You open the intake and watch qi pass through the channels you have carved. The original glyphs light alongside the new set you added, each holding steady as the assembly arms begin to move. You keep your hand against the console through a full cycle. The metal warms, then stays at the same temperature.',
    },
    {
      kind: 'text',
      text: "At your command, the engraving arm cuts a trial pattern into a scrap plate. You feed your qi through the finished channels and feel the full pressure of your Life Flourishing cultivation reach the final glyph. Its edges hold. Beside the old makers' mark on the console, you carve your own name and the date.",
    },
    {
      kind: 'text',
      text: 'The manufactory can now shape Life Flourishing puppet frames. Each frame requires an Artefact Blank (VI), ten Core Zongshi Ingots, and three Fracture Resonance Cores. A technique crystal of the sixth realm will give the finished puppet its attunement.',
    },
    { kind: 'flag', flag: puppetFactoryExpansionCompleted, value: '1', global: true },
    { kind: 'analytics', type: 'progression', eventName: 'puppetFactoryExpansionCompleted' },
  ],
  failure: [
    {
      kind: 'text',
      text: 'You seal the channels leading into the extension and lift your tools from the console. The original channels still carry qi to the workshop. Your unfinished extension can wait until you return.',
    },
    { kind: 'exit', preventQuestStepCompletion: true },
  ],
};

export const puppetFactoryExpansion: Quest = {
  name: 'Beyond the Original Design',
  description:
    'You have restored the Azurite manufactory to its intended capacity. You will need to push it beyond if you want to forge more.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Extend the Power Console at the Clockwork Forge Ruin.',
      completionCondition: puppetFactoryExpansionCompleted,
      event: {
        location: clockworkForgeRuinsName,
        steps: [
          { kind: 'location', location: puppetFoundryName },
          {
            kind: 'text',
            text: 'You unbolt the rim of the power console and lay fresh metal plates around its exposed formation. The original output glyphs must keep the existing machinery supplied while the new channels regulate the denser qi needed to engrave a sixth-realm puppet.',
          },
          {
            kind: 'text',
            text: 'You mark where channels from the original sources can branch onto the fresh plates. New output glyphs will have to share that flow with the ones already working. You lay out your tools on the smooth metal, leaving room to split the channels and bring them together again before they reach the strongest glyphs.',
          },
          puppetFactoryExpansionPuzzle,
        ],
      },
    },
  ],
  rewards: [],
};

export const puppetFactoryExpansionDiscoverySteps: EventStep[] = [
  {
    kind: 'text',
    text: "At the manufactory's engraving station, you let a thread of your qi enter the guide channel. The first node flares white and the arm locks against its stop. You cut the flow before the metal cracks. Even after your repairs, this workshop cannot handle the density of your Life Flourishing qi.",
  },
  {
    kind: 'text',
    text: 'You follow the channel back to the power console you restored when you first entered these ruins. Its five output glyphs sit within a thick metal rim, each feeding a channel that descends into the machinery below. You run a finger along the rim, thinking. And then you sense it. There is room to extend the formation beyond what its creators originally forged, if you can distribute the flow across a new and more powerful formation.',
  },
  {
    kind: 'text',
    text: 'You set your tools beside the console and begin measuring the space around it. The old repair marks give you a starting point. What comes after them will have to be your own work.',
  },
  { kind: 'flag', flag: puppetFactoryExpansionDiscovered, value: '1', global: true },
  { kind: 'quest', quest: puppetFactoryExpansion.name },
];
