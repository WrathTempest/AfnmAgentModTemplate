import { Quest } from '../../types';

export const theInfiniteBeyond: Quest = {
  name: 'The Infinite Beyond',
  description:
    'The world is dying, and the pillar fragments hold the only way to protect it from the ravages of the infinite beyond. Investigate and find a way to save Linghe from destruction.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      hint: 'Investigate the pillar fragments. (Not available in this game version)',
      completionCondition: '0',
    },
  ],
  rewards: [],
};
