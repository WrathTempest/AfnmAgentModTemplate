import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types';
import { lifeManifestAspects, lifeManifestDiary } from './tutorialIds';

export const lifeManifestTabTutorial: Tutorial = {
  name: 'lifeManifestTabTutorial',
  autoStart: true,
  contexts: [tutorialContexts.lifeManifestation],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description: 'Here you can monitor the lifeform you have manifested into the world.',
    },
    {
      kind: 'describe',
      elementId: lifeManifestAspects,
      description:
        'True life requires three soul aspects to be developed. Your manifested lifeform will do this on its own over time, focusing on the aspect you last selected as its goal.',
    },
    {
      kind: 'describe',
      elementId: lifeManifestDiary,
      description:
        'Here you can see a log of the lifeforms actions in its journey towards self-actualization.',
    },
    {
      kind: 'describe',
      elementId: lifeManifestAspects,
      description:
        'Once an aspect is fully developed, it will provide a capstone bonus that allows the lifeform to aid you out in the world.',
    },
    {
      kind: 'general',
      description:
        'The progress towards true life is not lost when you change the figment that is manifested. It simply changes its form.',
    },
    {
      kind: 'general',
      description:
        'Remember, true life cannot be forced. Guide and shape, but let it grow on its own.',
    },
  ],
};
