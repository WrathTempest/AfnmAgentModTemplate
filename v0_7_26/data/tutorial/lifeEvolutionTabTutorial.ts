import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types';

export const lifeEvolutionTabTutorial: Tutorial = {
  name: 'lifeEvolutionTabTutorial',
  autoStart: true,
  contexts: [tutorialContexts.lifeEvolution],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description: 'Here you can see the evolved species of lifeform you have created.',
    },
    {
      kind: 'general',
      description:
        'Each will cost a specific combination of essences to unlock. Once you have unlocked one, you will be able to manifest a figment of life.',
    },
    {
      kind: 'general',
      description: 'Explore and discover the myriad varieties of life available to you.',
    },
  ],
};
