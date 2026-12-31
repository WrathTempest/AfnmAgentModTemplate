import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';

export const manualPavilionTutorial: Tutorial = {
  name: 'manualPavilionTutorial',
  contexts: [tutorialContexts.manualPavilion],
  autoStart: true,
  steps: [
    {
      kind: 'general',
      description:
        'Manuals teach techniques and provide suggested stances. Select a manual to review its teachings and price before buying. You can use its stance or build your own in the Stances, Techniques, and Crafting Actions menu.',
    },
  ],
};
