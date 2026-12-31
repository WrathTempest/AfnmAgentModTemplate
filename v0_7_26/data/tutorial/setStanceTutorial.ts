import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';
import { stanceRulesButton, stancesList, stanceTechniquesList } from './tutorialIds';

export const setStanceTutorial: Tutorial = {
  name: 'setStanceTutorial',
  contexts: [tutorialContexts.stances],
  autoStart: true,
  steps: [
    {
      kind: 'describe',
      elementId: stancesList,
      description:
        'These are the stances you can select in combat. Drag them to rearrange the list, or edit one to change its techniques. Increasing battle sense unlocks more stances.',
    },
    {
      kind: 'describe',
      elementId: stanceRulesButton,
      description:
        'Stance rules can select a stance automatically, such as on the opening round or when health is low. You can also arrange stances into cycles. Tuning the rules is how you can make your style truly powerful.',
    },
  ],
};

export const editStanceTutorial: Tutorial = {
  name: 'editStanceTutorial',
  contexts: [tutorialContexts.editStance],
  autoStart: true,
  steps: [
    {
      kind: 'describe',
      elementId: stanceTechniquesList,
      description:
        'A stance runs its techniques from left to right during a combat round. Drag slotted techniques to change their order, or click one to remove it.',
    },
    {
      kind: 'general',
      description:
        'Select a technique from the list to add it to your stance. New realms unlock more slots, so check for empty slots after a breakthrough.',
    },
  ],
};
