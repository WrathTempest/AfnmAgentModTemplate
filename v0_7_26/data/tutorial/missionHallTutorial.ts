import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';

export const missionHallTutorial: Tutorial = {
  name: 'missionHallTutorial',
  contexts: [tutorialContexts.missionHall],
  autoStart: true,
  steps: [
    {
      kind: 'general',
      description:
        'Sect missions reward favour. Review their objectives and rewards before accepting. Accepted missions appear in your journal, where you can choose which quest to track.',
    },
  ],
};
