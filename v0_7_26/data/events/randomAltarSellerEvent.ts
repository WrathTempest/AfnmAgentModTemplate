import { GameEvent, TriggeredEvent } from '../../types';
import { suspiciousMan } from '../characters/suspiciousMan';
import { shenHendaAltarUnlocked } from '../flags/unlockFlags';
import { shenHendaCityName } from '../locations/locationNames';

const shenHendaAltarSellerEvent: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: `Shortly after entering the grand gates, you hear a voice calling to you from an alley to the side of the road.`,
    },
    {
      kind: 'speech',
      character: suspiciousMan.name,
      text: `"Hey you, yeah you." He says, waving you over. "Core Formation, huh? Looking to compress a bit? I might have something that can help you out with that."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Go on."`,
          children: [],
        },
        {
          text: `"I'm not interested."`,
          children: [
            {
              kind: 'speech',
              character: suspiciousMan.name,
              pose: 'smug',
              text: `"You sure? You won't get a chance like this again, I tell you."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Actually tell me more."`,
                  children: [],
                },
                {
                  text: `"I'm REALLY not interested."`,
                  children: [
                    {
                      kind: 'speech',
                      character: suspiciousMan.name,
                      text: `"Fine, your loss." He says, before walking off into the crowd.`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: suspiciousMan.name,
      pose: 'smiling',
      text: `"Nice nice. You see, I know compression altars are all the rage with you core formation folks, and I might just know of one. Off the books, hidden away, you know how it is." He glances around to make sure no one is listening. "I can let you in on it for a price though. 100,000 spirit stones should do it."`,
    },
    {
      kind: 'speech',
      character: suspiciousMan.name,
      pose: 'smug',
      text: `"What do you say. You interested?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Sure."`,
          condition: {
            kind: 'money',
            amount: 100000,
          },
          children: [],
        },
        {
          text: `"I'm not interested."`,
          children: [
            {
              kind: 'speech',
              character: suspiciousMan.name,
              text: `"Fine, your loss." He says, before walking off into the crowd.`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'money',
      amount: '-100000',
    },
    {
      kind: 'speech',
      character: suspiciousMan.name,
      pose: 'smug',
      text: `"Fantastic! I know you'd be smart enough to take me up on this offer." He says with a smirk. "The altar is tucked away in a quiet corner of the city. Here, take this key and map. It should lead you right to it." He says, shoving a crudely drawn map and a key into your hands. "Don't lose it!"`,
    },
    {
      kind: 'flag',
      flag: shenHendaAltarUnlocked,
      value: `1`,
      global: true,
    },
    {
      kind: 'text',
      text: `Before you can say another word, the man disappears into the crowd with your spirit stones. Hopefully, you haven't just been scammed.`,
    },
  ],
};

export const shenHendaAltarSellerTrigger: TriggeredEvent = {
  event: shenHendaAltarSellerEvent,
  name: 'shenHendaAltarSellerTrigger',
  trigger: `realm == coreFormation && money > 100000 && ${shenHendaAltarUnlocked} == 0`,
  triggerChance: 0.2,
  locations: [shenHendaCityName],
  screens: ['location'],
  resetMonths: { min: 12, max: 24 },
};
