import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import { pillarGridShardList, pillarGridBeams } from './tutorialIds';

export const pillarGridTutorial: Tutorial = {
  name: 'pillarGridTutorial',
  autoStart: true,
  contexts: [tutorialContexts.pillarGrid],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        "Welcome to the Pillar Grid! Here you can build and customize your soul pillar to prepare for breakthrough. Your pillar's stability is shown at the top center, this measures how well it will hold together.",
    },
    {
      kind: 'describe',
      elementId: pillarGridShardList,
      description:
        'These are your available pillar shards, organized by type. Qither Sources generate energy, Qither Absorption shards consume energy for effects and increase the stability requirement of your pillar, and Qither Channeling shards modify energy flow.',
    },
    {
      kind: 'describe',
      elementId: pillarGridShardList,
      description:
        'Click on a shard to lift it, then click on a grid tile to place it. When holding a shard, you can rotate it by right-clicking or it will auto-rotate when placed over existing beams.',
    },
    {
      kind: 'describe',
      elementId: pillarGridShardList,
      description:
        'Shards with multiple variants are marked with a ⚡ symbol. These offer different effects and will show a variant selector when placed.',
    },
    {
      kind: 'describe',
      elementId: pillarGridBeams,
      description:
        'Shards connect through beams of qither energy. Each shard shows arrows for inputs and outputs, plus the beam strength required for activation.',
    },
    {
      kind: 'describe',
      elementId: pillarGridBeams,
      description:
        'The grid in the center is where you place your shards. You can expand your pillar by spending qi in the Expand Grid panel, then using "Place Tiles" mode to add tiles adjacent to your existing grid.',
    },
    {
      kind: 'general',
      description:
        'Here you can truly build a breakthrough that is suited to you. Then only limit is your creativity and imagination.',
    },
  ],
};
