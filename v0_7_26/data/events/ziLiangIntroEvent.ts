import { ziLiang } from '../characters/ziLiang/ziLiang';
import { ziLiangUnlocked } from '../characters/ziLiang/ziLiangFlags';
import { tutorialCompleteMonth, ziLiangIntroComplete } from '../quests/questFlags';
import {
  fallingStarObservatoryName,
  jiaoRestStopName,
  liangTiaoVillageName,
  xiDianOutpostName,
} from '../locations/locationNames';
import { GameEvent, TriggeredEvent } from '../../types/event';

const ziLiangIntroEvent: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: `As you are standing before the Request Board, looking over the myriad of bounties and tasks pinned on it, a voice comes from behind you.`,
    },
    {
      kind: 'speech',
      character: ziLiang.name,
      pose: 'stern',
      text: `"Mind hurrying it up a bit, {mister/miss} sect disciple? Some of us aren't just here for some 'fame' or 'glory' but to actually help people."`,
    },
    {
      kind: 'text',
      text: `You turn to find a young man standing behind you. His clothing is devoid of any of the sigils or insignias of a sect or noble house, denoting him as a free cultivator.`,
    },
    {
      kind: 'speech',
      character: ziLiang.name,
      pose: 'shrugging',
      text: `"Well, you done there or what?" He prompts again, shuffling impatiently as he awaits your response. "I'd prefer to get on with a request today, if it's all the same to you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"Do you have a problem with me?"',
          children: [
            {
              kind: 'speech',
              character: ziLiang.name,
              pose: 'angry',
              text: `"No more than I have a problem with any of the rest of you nobles, playing at helping people only so far as you can wring some money out of them. Behind each of those papers is someone's life at stake, you know."`,
            },
          ],
        },
        {
          text: `"I'm sorry, do I know you?"`,
          children: [
            {
              kind: 'speech',
              character: ziLiang.name,
              pose: 'stern',
              text: `"Ha, I wouldn't expect a noble like you to pay any attention to the little folk like me. Beneath your notice, I'm sure."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm no noble"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: ziLiang.name,
      pose: 'startled',
      text: `The man steps back and analyses you briefly, a flash of confusion in his eyes. "No... you don't have that same stuck up air now do you. I..."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I only just recently joined the sect. I'm from Liang Tiao Village."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: ziLiang.name,
      pose: 'serious',
      text: `The man looks you over for a moment more, before dipping into a deep bow. "My deepest apologies. It seems I've jumped to some rather harsh conclusions. Let me restart, I'm ${ziLiang.name}, I hope we can move on from this."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm {fullname}. Nice to meet you, ${ziLiang.name}."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: ziLiang.name,
      text: `"Not a Gian, Lin, or Jinshu then? I guess you <i>were</i> telling the truth. Well, if you aren't from one of those families, and are looking to take on some requests, it would be nice to have some help around here. They just pile up, and there's never enough people to get them finished. It may sound like a pain, but they do pay honestly for completing a request."`,
    },
    {
      kind: 'speech',
      character: ziLiang.name,
      pose: 'shrugging',
      text: `"And who knows, we may meet each other out on one. I'm usually in the field, so if you see me, don't be afraid to say hi. I'm not as bad as I seem, I promise."`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'ziLiangIntro',
    },
    {
      kind: 'flag',
      flag: ziLiangUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'flag',
      flag: ziLiangIntroComplete,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: ziLiang.name,
      pose: 'smiling',
      text: `"Anyway, nice to meet you {forename}. Sorry again for earlier, and I hope to see you around town. Until then!"`,
    },
  ],
};

export const ziLiangIntroEventTrigger: TriggeredEvent = {
  event: ziLiangIntroEvent,
  name: 'ziLiangIntroEvent',
  trigger: `(month - ${tutorialCompleteMonth}) >= 6`,
  screens: ['location'],
  locations: [
    xiDianOutpostName,
    liangTiaoVillageName,
    jiaoRestStopName,
    fallingStarObservatoryName,
  ],
};
