import { GameEvent, TriggeredEvent } from '../../../types';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { genericOldMan2 } from '../../characters/genericOldMan2';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const shadowCloakWitnessEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `A commotion draws your attention to a shop ahead - a crowd has gathered to watch as city guards inspect the premises. The shop's sign, advertising cultivation manuals to those of extreme wealth, has been painted over with a strange symbol: a dark cloak wrapped in chains that appear to be breaking.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'weary',
      text: `"Another one," mutters a man beside you. "Third shop this week to have their texts stolen." His tone carries an unmistakable note of satisfaction.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Listen to the crowd',
          children: [
            {
              kind: 'text',
              text: `You drift through the onlookers, catching snippets of whispered conversation.`,
            },
            { kind: 'setMultiCharacter', left: [genericFemaleCultivator.name], right: [genericMaleCultivator.name] },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              text: `"...say they're distributing the manuals through the city..."`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              text: `"...about time someone stood up to their monopoly..."`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'worried',
              text: `"Quiet! The guards are watching..."`,
            },
          ],
        },
        {
          text: 'Examine the symbol',
          children: [
            {
              kind: 'text',
              text: `Moving closer, you notice the paint contains traces of qi - when you focus on it, the chains in the symbol seem to move slightly, their links straining against invisible forces.`,
            },
          ],
        },
        {
          text: 'Walk away',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `A guard emerges from the shop, holding a sheet of paper. His face darkens as he reads it.`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'angry',
      text: `"Another manifesto," he growls. "'Knowledge is the birthright of all cultivators. The noble houses' monopoly on cultivation techniques ends now.' Seditious nonsense."`,
    },
    {
      kind: 'flag',
      flag: 'shadowCloakShopRaidWitnessed',
      value: '1',
      global: true,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Examine one of the distributed manuals',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You hold out your hand to the man beside you. He gives you a fresh copy of the stolen foundation manual. His hand lingers inside his coat, then returns with his own worn text. Its circulation diagram ends at the third junction. The stolen version continues down the margin, crosses the return channel, and closes the route at the dantian.`,
            },
            {
              kind: 'text',
              text: `The guard reaches for the new manual. You close it and return it to the man. He opens both copies across the nearest crate. Other cultivators bring theirs forward. Every worn diagram ends at the same junction.`,
            },
            {
              kind: 'speech',
              character: genericOldMan2.name,
              text: `The old man taps the continuation with one nail. "Mine stops here. My son's stops here. Read the rest aloud."`,
            },
            {
              kind: 'text',
              text: `He copies the missing route into his grandson's manual. Brushes, charcoal stubs, and scraps of paper pass through the seated crowd. The captain folds the manifesto into his sleeve. No guard steps across the ring of open books.`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '3',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Help search for clues',
          children: [
            {
              kind: 'text',
              text: `You approach the guards and offer your assistance. They accept gratefully, letting you examine the scene.`,
            },
            {
              kind: 'text',
              text: `In a corner, you find a small pouch containing pills - seemingly dropped in haste. The guard thanks you for your help.`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: healingPillMap.pillarCreation,
                  amount: '2',
                },
              ],
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
          ],
        },
        {
          text: "Observe the guards' response",
          children: [
            {
              kind: 'text',
              text: `You watch as more guards arrive, their expressions growing increasingly concerned as they discuss the situation in hushed tones. One mentions this is the third such incident this week.`,
            },
          ],
        },
        {
          text: 'Talk to the shopkeeper',
          children: [
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'worried',
              text: `"They took everything. Every restricted manual, every higher-realm technique scroll." He wrings his hands. "But they left payment. More than fair market value, with a note saying 'for your trouble.'"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `As the crowd begins to disperse, you notice an old man speaking quietly to his grandson.`,
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      pose: 'thoughtful',
      text: `"When I was young, anyone could learn cultivation if they had the talent. Then the noble houses began their 'regulations' and 'licenses.' Now look - we must beg for scraps of knowledge while they hoard techniques that could save lives."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ask about the past',
          children: [
            {
              kind: 'speech',
              character: genericOldMan2.name,
              pose: 'thoughtful',
              text: `"Oh, I... ah. It was better, back then, centuries ago. These old eyes have seen much, over the years. Back then knowledge was free, the celestial emperor decreed it. His descendants are a joke, in comparison, those who did not even have the guts to ascend with him. But the winds shift, and perhaps those days are returning at last..."`,
            },
          ],
        },
        {
          text: 'Leave quietly',
          children: [
            {
              kind: 'text',
              text: `You slip away, mind churning with thoughts about the growing tensions in the city.`,
            },
          ],
        },
      ],
    },
  ],
};

export const shadowCloakWitnessEventTrigger: TriggeredEvent = {
  event: shadowCloakWitnessEvent,
  name: 'shadowCloakWitnessEvent',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
