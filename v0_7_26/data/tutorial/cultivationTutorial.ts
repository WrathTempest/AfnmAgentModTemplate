import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';
import {
  bottleneckBar,
  pillSlot,
  breakthroughRequirements,
  breakthroughStats,
  beginBreakthroughButton,
} from './tutorialIds';

export const cultivationTutorial: Tutorial = {
  name: 'cultivationTutorial',
  contexts: [tutorialContexts.cultivation],
  autoStart: true,
  steps: [
    {
      kind: 'general',
      description:
        'Prepare for your next realm in the Cultivation Chamber. Your first breakthrough requires a True Awakening Pill. Later realms require more preparation and materials.',
    },
    {
      kind: 'describe',
      elementId: pillSlot,
      description:
        'Material slots hold the items needed for your breakthrough. Select a slot to choose a suitable item from your inventory.',
    },
    {
      kind: 'describe',
      elementId: bottleneckBar,
      description:
        'Within a realm, minor bottlenecks require qi and suitable Bottleneck Breakthrough Pills. Once you reach Late stage, review the available breakthroughs to the next realm.',
    },
  ],
};

export const breakthroughTutorial: Tutorial = {
  name: 'breakthroughTutorial',
  contexts: [tutorialContexts.breakthrough],
  autoStart: true,
  steps: [
    {
      kind: 'describe',
      elementId: breakthroughRequirements,
      description:
        'These requirements must be met before you can begin. Hover over a material requirement for a hint about obtaining it.',
    },
    {
      kind: 'describe',
      elementId: breakthroughStats,
      description:
        'These are the improvements this breakthrough grants. You can compare options before committing.',
    },
    {
      kind: 'describe',
      elementId: beginBreakthroughButton,
      description:
        'Begin Breakthrough becomes available when you meet the requirements. The button shows how long the breakthrough takes.',
    },
  ],
};
