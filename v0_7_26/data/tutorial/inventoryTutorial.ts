import { tutorialContexts } from './tutorialContexts';
import { equipmentRow } from './tutorialIds';
import type { Tutorial } from '../../types/tutorial';

export const inventoryTutorial: Tutorial = {
  name: 'inventoryTutorial',
  contexts: [tutorialContexts.inventory, tutorialContexts.eventInventory],
  autoStart: true,
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is your spatial ring, that holds all your items. It has no limit as to its size.',
    },
    {
      kind: 'general',
      description:
        'Many items can be activated in your inventory, to be consumed, equipped, or otherwise used. Explore and find out what they do.',
    },
    {
      kind: 'describe',
      elementId: equipmentRow,
      description:
        'This is your equipment. Click a slot to change the equipment in it. You can also hold down the Ctrl key and hover an item to compare it with your currently equipped one.',
    },
  ],
};
