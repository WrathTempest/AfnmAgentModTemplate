import { GameEvent, TriggeredEvent } from '../../../types';
import { genericAlchemistBoy } from '../../characters/genericAlchemistBoy';
import { shenHendaCityName } from '../../locations/locationNames';
import { alchemistBuyerDecline } from './exaltedflags';

export const shenHendaAlchemistBuyerApprehendedEvent: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: `Walking through the streets of the city, you hear a gasp followed by an angry man's shout.`,
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'stern',
      text: `"I graciously gave you that herb garden, and it has been a while yet you've continued to turn down my requests!"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `realm >= 5`,
          children: [
            {
              kind: `text`,
              text: `The man takes a few steps forward, before stumbling and paling rapidly.`,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              pose: 'worried',
              text: `"Y-y-you broke through...? Pl-please forgive my rudeness great {sir/ma'am}. I got to be apart of such a grand figures rise, so you can instead consider that garden a gift, please hold your anger at my insolence."`,
            },
            {
              kind: 'text',
              text: `As with all his previous dealings, he appeared and disappeared in a flash, hardly a moment to think between.`,
            },
          ],
        },
        {
          condition: `realm < 5`,
          children: [
            {
              kind: 'text',
              text: `The man rushes forward, before raising his voice higher and pointing at your face.`,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              pose: 'stern',
              text: `"It was in good faith I entrusted that herb garden to you, do you not know how much it cost me!? And yet all I ask is for herbs occasionally, but you turned me down time after time!"`,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              text: `"It pains me to do this, but I have no choice, I'll call the guards over if you don't return my garden to me!"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Mention his ban from Celadon Flame.`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              pose: 'worried',
              text: `The man's face pales and begins laughing nervously. "Ah {brother/sister}, there is no need for all that. It seems I'm really no worse off than I was before, no? Let's just leave it at this."`,
            },
            {
              kind: 'text',
              text: `Even before he finishes his statement, he is already rushing away. In less than a blink of an eye, he vanishes from view, his ever mysterious movement technique eluding you until the end.`,
            },
          ],
        },
      ],
    },
  ],
};

export const shenHendaAlchemistBuyerApprehendedTrigger: TriggeredEvent = {
  event: shenHendaAlchemistBuyerApprehendedEvent,
  name: 'shenHendaAlchemistBuyerApprehendedTrigger',
  trigger: `${alchemistBuyerDecline} > 5 && realm >= coreFormation`,
  screens: ['location'],
  locations: [shenHendaCityName],
};
