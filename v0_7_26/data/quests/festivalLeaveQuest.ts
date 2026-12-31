import type { Quest } from '../../types/quest';
import { festivalEnded } from '../tutorial/festivalFlags';

export const festivalLeaveQuest: Quest = {
  name: 'A Festival Completed',
  description:
    'All the work for the festival is complete. All that is left is to enjoy yourself, then eventually head home.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      completionCondition: festivalEnded,
      hint: 'Leave the festival.',
    },
  ],
  rewards: [],
};
