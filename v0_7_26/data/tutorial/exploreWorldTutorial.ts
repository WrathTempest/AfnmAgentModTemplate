import { thirdMountainName } from '../locations/locationNames';
import { crossroadsExplorationPercentage } from './tutorialIds';
import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';

export const exploreWorldTutorial: Tutorial = {
  name: 'exploreWorldTutorial',
  contexts: [tutorialContexts.worldMap, tutorialContexts.accessibleWorldMap],
  autoStart: true,
  steps: [
    {
      kind: 'general',
      description:
        'Welcome to the wide world of Linghe! You can finally explore and discover all it has to offer.',
    },
    {
      kind: 'describe',
      elementId: thirdMountainName,
      description:
        'Select a location to travel and see the characters, events, and activities available there.',
    },
    {
      kind: 'describe',
      elementId: crossroadsExplorationPercentage,
      description:
        'Some locations can be explored to reveal new destinations. Its exploration percentage shows how much you have uncovered. If it is less than 100%, there is more to be found by exploring there.',
    },
    {
      kind: 'general',
      description:
        'There is a lot to be discovered throughout the world. Explore, uncover, and walk your path to power.',
    },
  ],
};
