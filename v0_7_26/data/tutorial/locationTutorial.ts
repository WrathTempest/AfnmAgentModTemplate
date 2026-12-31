import { tutorialContexts } from './tutorialContexts';
import type { Tutorial } from '../../types/tutorial';
import {
  calendarButton,
  travelButton,
  inventoryButton,
  questButton,
  requestBoardButton,
  locationCharacterList,
  stancesButton,
} from './tutorialIds';

export const locationTutorial: Tutorial = {
  name: 'locationTutorial',
  contexts: [tutorialContexts.festivalLocation],
  autoStart: true,
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'Welcome to Liang Tiao Village, your home in the wide world of Linghe. Every location has its own unique features and buildings.',
    },
    {
      kind: 'describe',
      elementId: requestBoardButton,
      description:
        'This building is a request board. Here you can take requests to help with the setup of the festival.',
    },
    {
      kind: 'describe',
      elementId: locationCharacterList,
      description:
        'Here you can see the characters currently at the location. Click their portraits to speak with them.',
    },
    {
      kind: 'describe',
      elementId: inventoryButton,
      description: 'Here you can access your inventory and change your equipment.',
    },
    {
      kind: 'describe',
      elementId: questButton,
      description: 'Here you can see your current quests.',
    },
    {
      kind: 'describe',
      elementId: stancesButton,
      description: 'Here you can change your combat and crafting loadouts.',
    },
    {
      kind: 'describe',
      elementId: calendarButton,
      description: 'Here you can see the calendar and skip time.',
    },
    {
      kind: 'describe',
      elementId: travelButton,
      description:
        'Explore the festival, enjoy yourself, and once you are done click here to leave.',
    },
  ],
};
