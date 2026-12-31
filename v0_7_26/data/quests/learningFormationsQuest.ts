import { Quest } from '../../types/quest';
import { formationsLearned } from '../flags/unlockFlags';

export const learningFormations: Quest = {
  name: 'Learning Formations',
  description:
    'You have discovered a formation carved with a precision you cannot follow. Find someone to teach you the basics of the art before you can hope to make sense of it.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      completionCondition: formationsLearned,
      hint: 'Find someone to teach you the basics of formations.',
    },
  ],
  rewards: [],
};
