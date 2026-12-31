import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types';
import {
  worldExpansionBar,
  triggerIncursionButton,
  minorAspectSlots,
  firmamentPressure,
} from './tutorialIds';

export const lifeWorldTabTutorial: Tutorial = {
  name: 'lifeWorldTabTutorial',
  autoStart: true,
  contexts: [tutorialContexts.lifeWorld],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is your budding inner world. Here you can see your small pocket of reality and the life within it.',
    },
    {
      kind: 'describe',
      elementId: worldExpansionBar,
      description:
        'This is your world expansion. You can expand it via pushing against the firmament through an incursion. As it increases, the firmament push back harder, and the incursions will increase in difficulty. Additionally, there are certain bottlenecks that require more developed lifeforms to pass, hover the nodes for more details.',
    },
    {
      kind: 'describe',
      elementId: triggerIncursionButton,
      description:
        'Here you can trigger an incursion. This will pit your lifeform against the firmament itself. If victorious you will expand your world and be able to snatch some of the firmaments power for yourself.',
    },
    {
      kind: 'describe',
      elementId: minorAspectSlots,
      description:
        'Here you can augment your world with minor aspects recovered from others. This increases the essence your world produces.',
    },
    {
      kind: 'describe',
      elementId: firmamentPressure,
      description:
        'The firmament will continually push against your soul, trying to crush you. When this reaches 100%, an incursion will occur. Whilst the incursion exists, your strength will be sapped.',
    },
    {
      kind: 'general',
      description:
        'Push back the firmament until your world reaches its full potential, and become the master of your own reality.',
    },
  ],
};
