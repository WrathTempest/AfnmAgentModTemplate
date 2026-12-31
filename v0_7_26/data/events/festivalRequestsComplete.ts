import type { TriggeredEvent } from '../../types/event';
import { festivalElder } from '../characters/tutorialFestivalCharacters';
import { festivalLocationId } from '../locations/locationNames';
import { festivalLeaveQuest } from '../quests/festivalLeaveQuest';
import { festivalActive, festivalRequestsComplete } from '../tutorial/festivalFlags';

export const festivalRequestsCompleteTrigger: TriggeredEvent = {
  name: 'festivalRequestsComplete',
  trigger: `${festivalActive} && ${festivalRequestsComplete}`,
  screens: ['location'],
  locations: [festivalLocationId],
  event: {
    location: festivalLocationId,
    steps: [
      {
        kind: 'speech',
        character: festivalElder.name,
        text: `Zuang Fu catches you by the request board. "You took the whole lot? I told you to save some time for yourself! Thank you, {forename}. Go on home when you've had your fill. We can manage the clearing up."`,
      },
      { kind: 'quest', quest: festivalLeaveQuest.name },
    ],
  },
};
