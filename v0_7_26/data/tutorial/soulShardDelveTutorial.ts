import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import { delveProgressBar, delveEnterButton } from './tutorialIds';

export const soulShardDelveTutorial: Tutorial = {
  name: 'soulShardDelveTutorial',
  autoStart: true,
  contexts: [tutorialContexts.soulShardDelve],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is a Soul Shard. Here you can arrange pillar shards to channel qither through the remains of a shattered soul pillar, and then delve into it to claim the rewards within.',
    },
    {
      kind: 'general',
      description:
        'The source emits qither and cannot be moved. After a successful delve its qither will be consumed, and will need to be replenished by inserting a new unstable qither source.',
    },
    {
      kind: 'general',
      description:
        'Additionally there are a number of fixed absorbers that must be empowered to be able to delve the shard. You can gain bonus rewards by heavily empowering the fixed absorbers, so hover each to view the available rewards.',
    },
    {
      kind: 'describe',
      elementId: delveProgressBar,
      description:
        'This bar tracks the total qither you have channelled into this shard across all your delves. Each marker is a threshold. Crossing one strengthens the figments you face in the delve and raises the rarity of the remnants you can win. Additionally, it will expand the size of the fragmented pillar. You can see where the pillar will expand to as ghost tiles.',
    },
    {
      kind: 'describe',
      elementId: delveEnterButton,
      description:
        'Once every fixed absorber is receiving qither, you can delve the shard. The difficulty of the encounter is based on the total qither across all absorbers, the thresholds passed, and the variety of shards you have placed.',
    },
    {
      kind: 'general',
      description: 'Lay out your shards, light up the absorbers, and delve when you are ready.',
    },
  ],
};
