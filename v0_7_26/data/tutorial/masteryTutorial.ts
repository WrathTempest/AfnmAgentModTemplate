import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';
import { masteryUpgrade, masteryConfirm } from './tutorialIds';

export const masteryTutorial: Tutorial = {
  name: 'masteryTutorial',
  contexts: [tutorialContexts.mastery],
  autoStart: true,
  steps: [
    {
      kind: 'general',
      description:
        'Mastery adds effects to a combat technique or crafting action. Each attempt costs qi and rolls a new set of effects.',
    },
    {
      kind: 'describe',
      elementId: masteryUpgrade,
      description:
        'Spend mastery points to improve eligible effects. Unspent points are lost when you confirm this attempt. You can undo upgrades before confirming.',
    },
    {
      kind: 'describe',
      elementId: masteryConfirm,
      description:
        "On later attempts, you can keep a previous effect instead of its new counterpart. Only newly rolled effects can be upgraded with this attempt's points. Confirm when you are satisfied with your choices.",
    },
  ],
};
