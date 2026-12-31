import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';
import {
  completionBar,
  craftingActions,
  craftingCondition,
  perfectionBar,
  qiPoolBar,
  stabilityBar,
} from './tutorialIds';

export const craftingTutorial: Tutorial = {
  name: 'craftingTutorial',
  contexts: [tutorialContexts.crafting, tutorialContexts.sublimeCrafting],
  autoStart: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the crafting screen, where you attempt to create a new item by filling the completion bar before draining the stability bar.',
    },
    {
      kind: 'describe',
      elementId: completionBar,
      description:
        'This is the completion bar. When this bar is filled, the craft will succeed. A full completion bar is always a successful craft, even if the stability bar is also drained to 0 on the same action.',
    },
    {
      kind: 'describe',
      elementId: perfectionBar,
      description:
        'This is the perfection bar. As this bar fills, the percentage chance for the completed craft to be perfect increases. Perfect crafts are either more powerful versions of the base item, or a greater quantity of it.',
    },
    {
      kind: 'describe',
      elementId: stabilityBar,
      description:
        'This is the stability bar. When this bar reaches 0, the craft ends. Each action you take will also drain the maximum stability by 1.',
    },
    {
      kind: 'describe',
      elementId: craftingCondition,
      description:
        'This is the current craft condition, and the next 3 future conditions. Different conditions have different effects that can be taken advantage of. Hover over each to see what they do.',
    },
    {
      kind: 'describe',
      elementId: qiPoolBar,
      description:
        'This is your qi pool, expended to activate your more powerful crafting actions.',
    },
    {
      kind: 'describe',
      elementId: craftingActions,
      description: `This is your current crafting action loadout. Your loadout is automatically filled with new actions you learn, and can be modified on the 'Stances, Techniques, and Crafting Actions' screen. You will gain new slots by increasing your realm, and every 200 craft skill.`,
    },
    {
      kind: 'describe',
      elementId: craftingActions,
      description: `Each action has a cost of stability and/or qi pool, and a variety of effects. Hover over each to see the specifics of what they do. You can also use suitable pills during a craft. Then, when you are ready, begin to craft.`,
    },
  ],
};
