import { GameEvent, TriggeredEvent } from '../../types/event';
import { astronomerJia } from '../characters/astronomerJia';
import { astronomerJiaName } from '../characters/characterNames';
import { fallingStarObservatoryName } from '../locations/locationNames';
import { observatoryEntered } from '../quests/questFlags';

const observatoryEnter: GameEvent = {
  location: fallingStarObservatoryName,
  steps: [
    {
      kind: 'text',
      text: 'You carefully enter the strange building standing at the very top of The Ascent, watching for any dangers. When you spot movement, you almost strike before realising it is not a spirit beast.',
    },
    {
      kind: 'speech',
      character: astronomerJia.name,
      pose: 'weary',
      text: `"Heavens take this place, where are the lenses?" The strange man mutters to himself, his back to you.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Ahem"`,
          children: [],
        },
        {
          text: `"What is this place?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: astronomerJia.name,
      pose: 'startled',
      text: `"Heavens!" The man yells, jumping almost to the ceiling and spinning around. "Where did you sneak up from?"`,
    },
    {
      kind: 'speech',
      character: astronomerJia.name,
      pose: 'weary',
      text: `He pauses and closes his eyes a moment, collecting himself. "No, you are obviously a Disciple. Are you here to join the Observatory?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"No"`,
          children: [
            {
              kind: 'speech',
              character: astronomerJia.name,
              pose: 'weary',
              text: `"Are you sure? This is an important place you know." He pauses for a long few moments, before sighing. "What do they teach disciples these days..."`,
            },
          ],
        },
        {
          text: `"What is this place?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: astronomerJia.name,
      text: `The man clears his throat, before gesturing around. "This is the Falling Star Observatory, where we keep an eye on the stars above, to spot any falling to the earth. If left unchecked, the heavenly domains within can unleash untold destruction on the land, so the sect does its best to clean them up. The fact that they contain priceless materials helps too, I'm sure."`,
    },
    {
      kind: 'speech',
      character: astronomerJia.name,
      pose: 'worried',
      text: `"That all means that without us, everyone in this land would be dead. Quite the important task, don't you think? Fancy joining now?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Sure"`,
          children: [
            {
              kind: 'speech',
              character: astronomerJia.name,
              pose: 'smiling',
              text: `"Ah, don't be hasty! The Star Observers als- wait you'll join?" ${astronomerJiaName} pauses in shock, before breaking into a wide smile.`,
            },
            {
              kind: 'speech',
              character: astronomerJia.name,
              text: `"Excellent! You'll find the headquarters just nearby. If you head in, they'll ask you some more questions and ensure you get signed up!"`,
            },
          ],
        },
        {
          text: `"I'll think about it"`,
          children: [
            {
              kind: 'speech',
              character: astronomerJia.name,
              text: `"No need to make any final decisions yet. You could still help by heading up further to the Star Draped Peak and destroying the beasts the heavenly dust creates there. Every little bit helps."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: astronomerJia.name,
      pose: 'smiling',
      text: `"Feel free to use the facilities here in the meantime too. I think you'll find us fairly well stocked, even given our remote location."`,
    },
    {
      kind: 'flag',
      flag: observatoryEntered,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'observatoryEnter',
    },
    {
      kind: 'speech',
      character: astronomerJia.name,
      pose: 'smiling',
      text: `"We'll make an astronomer of you yet!"`,
    },
  ],
};

export const observatoryEnterEventTrigger: TriggeredEvent = {
  event: observatoryEnter,
  name: 'observatoryEnter',
  trigger: '1',
  screens: ['location'],
  locations: [fallingStarObservatoryName],
};
