import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { curatorName } from '../../characters/characterNames';
import { nineMountainSectName } from '../../locations/locationNames';
import { nineMountainSectExaltedFlag } from './exaltedflags';

export const nineMountainSectExaltedEvent: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: `Upon stepping through the sect's protection formation, you receive a message calling for an immediate meeting with the Vault Curator. Putting a pause on your current actions, you quickly make your way to him.`,
    },
    {
      kind: 'speech',
      character: curatorName,
      pose: 'smiling',
      text: `"{forename}, you're here, very good. I have kept a record of your work for the sect, and the elders have noticed your loyalty. The sect has deemed you worthy of hiring its dharma protector. Of course this comes at a cost, but your sect duties should leave you able to afford it."`,
    },
    {
      kind: 'speech',
      character: curatorName,
      text: `"I hereby declare {forename} one of our valued disciples and grant you the right to hire the sect's dharma protector." The curator looks across the desk at you. "Speak to me when you need protection. The protector will ride beside you on a transport sword."`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'nineMountainSectExaltedEvent',
    },
    {
      kind: 'flag',
      flag: nineMountainSectExaltedFlag,
      value: `1`,
      global: true,
    },
    {
      kind: 'text',
      text: `Bowing deeply, you make your exit to continue what you had planned.`,
    },
  ],
};

export const nineMountainSectExaltedTrigger: TriggeredEvent = {
  event: nineMountainSectExaltedEvent,
  name: 'nineMountainSectExaltedTrigger',
  trigger: `${flag(nineMountainSectName)} >= 25`,
  locations: [nineMountainSectName],
  screens: ['location'],
};
