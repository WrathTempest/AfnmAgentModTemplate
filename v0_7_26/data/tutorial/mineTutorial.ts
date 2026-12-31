import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  flareIndicator,
  mineNodeCost,
  mineNodeDescription,
  mineNodeDistance,
  mineNodeEmbarkButton,
  unseenMineNode,
} from './tutorialIds';

export const mineTutorial: Tutorial = {
  name: 'mineTutorial',
  autoStart: true,
  contexts: [tutorialContexts.mine, tutorialContexts.accessibleMine, tutorialContexts.mineEmbark],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the Yinying Mine. Here you will delve deep beneath the earth, discovering valuable cultivation resources and battling fearsome foes. Each chamber you visit will open up more paths for you to follow.',
    },
    {
      kind: 'describe',
      elementId: flareIndicator,
      description:
        'This is your current stock of Flares. You cannot explore the mine without them, so ensure you can maintain a steady supply.',
    },
    {
      kind: 'click',
      elementId: unseenMineNode,
    },
    {
      kind: 'describe',
      elementId: mineNodeDescription,
      description:
        'Here you can see a description of what challenges or rewards await you in this chamber.',
    },
    {
      kind: 'describe',
      elementId: mineNodeDistance,
      description:
        'Here you can see the distance the chamber lies away from you. The further the distance, the more days exploring this route will take, and the more shadow beasts will attack you on the way.',
    },
    {
      kind: 'describe',
      elementId: mineNodeCost,
      description:
        'This is the Flare cost of attempting to explore this chamber. The deeper you venture into the mine, the higher this cost will become.',
    },
    {
      kind: 'describe',
      elementId: mineNodeEmbarkButton,
      description: 'Click here to begin exploration of this route.',
    },
  ],
};
