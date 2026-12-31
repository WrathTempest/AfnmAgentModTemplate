import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { yufuChenName } from '../../characters/characterNames';
import { genericWoman8 } from '../../characters/genericWoman8';
import { crystalShoreName } from '../../locations/locationNames';
import { crystalShoreExaltedFlag } from './exaltedflags';

const crystalShoreExaltedEvent: GameEvent = {
  location: crystalShoreName,
  steps: [
    {
      kind: 'text',
      text: `Upon arriving to the shore a handful of locals notice you and are visibly excited. One woman of the bunch musters up her courage to fly over to you.`,
    },
    {
      kind: 'speech',
      character: genericWoman8.name,
      pose: 'smiling',
      text: `"Are you perhaps {forename}?!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Yes, I am...?"`,
          children: [
            {
              kind: 'speech',
              character: genericWoman8.name,
              pose: 'smiling',
              text: `"I knew it! We've heard all about your exploits in the lake, I can't believe I met you!" The woman jumps in joy before collecting herself.`,
            },
          ],
        },
        {
          text: `"No, you've mistaken me for someone else."`,
          children: [
            {
              kind: 'speech',
              character: genericWoman8.name,
              pose: 'smiling',
              text: `"You're such a jokester! You're the spitting image behind all the accolades and rumors going around! I can't believe I got to meet you!" The woman jumps in joy before collecting herself.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericWoman8.name,
      text: `"By the way, have you spoken with ${yufuChenName} recently? She's been asking around, in the hopes of meeting with you if you were in the area." The woman adjusts her clothes before continuing. "Anyway, thank you for talking with me, I won't hold you up any longer!"`,
    },
    {
      kind: 'text',
      text: `Taking the woman's advice, you find your way to ${yufuChenName}.`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'smiling',
      text: `"{forename}, it's good to see you. I've been hoping to see you recently, I'm glad you're here."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I've heard, what is this about?"`,
          children: [],
        },
        {
          text: `"Is there an issue with the lake?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'thoughtful',
      text: `"Oh no, no. Nothing so serious. Recently your name is on the mind of everyone around here. Your actions speak loudly and we all can't thank you enough. As such, I've decided to let you in on a rare opportunity."`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'thoughtful',
      text: `"You see, as a byproduct of the powerful pressure involved here, us locals have created an extraordinarily coveted pill, but its source and crafting methods are kept under heavy wraps. With your great acclaim and assistance to this region, I could think of no better reward than to allow you to receive a share whenever we have an extra produced."`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'weary',
      text: `"The production is a costly, <b>TIMELY</b> procedure. As such, if you stop by every 3 years, I can guarantee you one of these pills. Thank you so much for the things you've done for us {forename}."`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'crystalShoreExaltedEvent',
    },
    {
      kind: 'flag',
      flag: crystalShoreExaltedFlag,
      value: `1`,
      global: true,
    },
    {
      kind: 'text',
      text: `${yufuChenName} escorts you a short distance before thanking you and bowing one more time.`,
    },
  ],
};

export const crystalShoreExaltedTrigger: TriggeredEvent = {
  event: crystalShoreExaltedEvent,
  name: 'crystalShoreExaltedTrigger',
  trigger: `${flag(crystalShoreName)} >= 25`,
  locations: [crystalShoreName],
  screens: ['location'],
};
