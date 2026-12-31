import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { freeCultivatorII } from '../../characters/freeCultivators/freeCultivatorII';
import { ziLiangName } from '../../characters/ziLiang/ziLiangFlags';
import { xiDianOutpostName } from '../../locations/locationNames';
import { xidianTrainingBossFlag } from './exaltedflags';

const xidianOutpostExaltedEvent: GameEvent = {
  location: xiDianOutpostName,
  steps: [
    {
      kind: 'text',
      text: `As you enter the outpost, you are greeted by a guard warmly.`,
    },
    {
      kind: 'speech',
      character: freeCultivatorII.name,
      pose: 'smiling',
      text: `"Welcome {forename}, always a pleasure to see you around. Oh, actually, you should speak with ${ziLiangName}. I heard he's been petitioning to get you privileges for our training beasts."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Training beasts?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: freeCultivatorII.name,
      text: `"We've got a little something to whip the new bloods into shape. Wouldn't want somebody useless fighting by your side during a beast wave. ${ziLiangName} will get you up to speed, I must get back to my duties."`,
    },
    {
      kind: 'text',
      text: `The guard bows lightly before turning and attending to his post. Turning, you find your way around the outpost to find ${ziLiangName}.`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"Hey {forename}! I've got great news! I was going to try to get you access to the warrior training they hold here, but who would've thought your name was so bespoke here already." ${ziLiangName} laughs heartily before continuing. "With barely a word out of my mouth, there were plenty of people vouching for you to allow you to join in!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Slow down, what is this all about?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'laughing',
      text: `"Hah! Good point, sorry about that. ${xiDianOutpostName} is a somewhat important location. As such, they handle the training of their own forces. Can't really expect others to always be around during a beast wave after all."`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'serious',
      text: `"To facilitate their training, members of the guard will occasionally capture an apex beast from a far off region and bring it back. They don't really explain much about the source, but the premise is that a different beast will expand your battle senses. By fighting something different from the typical region, you will be prepared even if the beast wave changes suddenly."`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'thoughtful',
      text: `"There's always countless people trying to be allowed access, but many come and go, so the selection is usually quite strict. <b><i>That's</i></b> why I was running around trying to solicit sponsors for you, but you beat me to it."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"So, what do I do now then?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'pointing',
      text: `"Now all you need to do is wait. I'll send you a notification at the start of a month if the training is to be held, so if you see my message, you should rush back here, oh, and make sure you're prepared. Wouldn't want to waste the opportunity, it only comes up every now and then."`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'xidianOutpostExaltedEvent',
    },
    {
      kind: 'flag',
      flag: xidianTrainingBossFlag,
      value: `1`,
      global: true,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"I'll catch you around {forename}, I took some time off to try and get you those rights, so I'm sure there are plenty of people who need help with my absence!"`,
    },
    {
      kind: 'text',
      text: `${ziLiangName} flies off, looking tired and motivated as always.`,
    },
  ],
};

export const xidianOutpostExaltedEventTrigger: TriggeredEvent = {
  event: xidianOutpostExaltedEvent,
  name: 'xidianOutpostExaltedEventTrigger',
  trigger: `${flag(xiDianOutpostName)} >= 25`,
  locations: [xiDianOutpostName],
  screens: ['location'],
};
