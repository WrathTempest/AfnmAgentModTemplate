import { GameEvent, TriggeredEvent } from '../../types/event';
import { gatekeeperName } from '../characters/characterNames';
import { gatekeeperMet } from '../characters/gatekeeper';
import { gateOfSlaughterOpen } from '../locations/coreFormation/gateOfSlaughter';
import { gateOfSlaughterName, southernWasteEntranceName } from '../locations/locationNames';
import { theNorthernWastes } from '../quests/theNorthernWastes';

const gateOfSlaughterEnterEvent: GameEvent = {
  location: gateOfSlaughterName,
  steps: [
    {
      kind: 'text',
      text: 'You approach the northern gate of the city, the air growing heavier with each step. The gate is a massive structure, the stone walls stretching up into the sky, and the gates themselves a pair of massive iron doors, each one easily the height of the tallest of beasts. The doors are closed, but you can see a small door set into the side of the gate, a guard standing watch.',
    },
    {
      kind: 'flag',
      flag: gatekeeperMet,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: gatekeeperName,
      pose: 'shouting',
      text: `"Halt, traveller. This is the Gate of Slaughter, and it is not a place for the faint of heart. Best for you to head back to the city."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's out there?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: gatekeeperName,
      pose: 'smiling',
      text: `"The Northern Wastes. Death, desolation, and demonic cultivators. Letting just anyone wander out there would be the same as feeding those scum sacrifices. The city has a policy against that." He says, his mouth quirking up in a smile.`,
    },
    {
      kind: 'speech',
      character: gatekeeperName,
      text: `"But, if you think you're tough enough to handle it, you can prove it. I'll let you through if you can defeat me in combat. What do you say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Fight the gatekeeper`,
          children: [
            {
              kind: 'speech',
              character: gatekeeperName,
              pose: 'smiling',
              text: `"Well then, let's see if that confidence has any real merit."`,
            },
            {
              kind: 'fightCharacter',
              character: gatekeeperName,
              restoreHpOnDefeat: true,
              victory: [
                {
                  kind: 'speech',
                  character: gatekeeperName,
                  pose: 'smiling',
                  text: `"Well, not all talk I see. Go on through, then. But be careful, the wastes are no place for the unprepared."`,
                },
                {
                  kind: 'analytics',
                  type: 'progression',
                  eventName: 'gatekeeperDefeated',
                },
                {
                  kind: 'flag',
                  flag: gateOfSlaughterOpen,
                  value: '1',
                  global: true,
                },
                {
                  kind: 'unlockLocation',
                  location: southernWasteEntranceName,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: gatekeeperName,
                  text: `"You're not ready. Come back when you're stronger."`,
                },
                {
                  kind: 'quest',
                  quest: theNorthernWastes.name,
                },
              ],
            },
          ],
        },
        {
          text: `Leave`,
          children: [
            {
              kind: 'speech',
              character: gatekeeperName,
              pose: 'smiling',
              text: `"Good choice. The Northern Wastes are no place for the unprepared."`,
            },
            {
              kind: 'quest',
              quest: theNorthernWastes.name,
            },
          ],
        },
      ],
    },
  ],
};

export const gateOfSlaughterEnterEventTrigger: TriggeredEvent = {
  event: gateOfSlaughterEnterEvent,
  name: 'gateOfSlaughterEnterEvent',
  trigger: '1',
  screens: ['location'],
  locations: [gateOfSlaughterName],
};
