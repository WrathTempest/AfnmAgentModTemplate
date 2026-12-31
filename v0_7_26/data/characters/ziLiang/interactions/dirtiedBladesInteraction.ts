import { TalkCharacterInteraction } from '../../../../types';
import { shenHendaCityName } from '../../../locations/locationNames';
import { sketchyNobleThug1 } from '../../../monsters/ziLiang/nobleThugMan1';
import { sketchyNobleThug2 } from '../../../monsters/ziLiang/nobleThugMan2';
import { sketchyNobleThug3 } from '../../../monsters/ziLiang/nobleThugWomanJinshu';
import { dirtiedBladesOfTheNobles } from '../../../quests/ziLiang/dirtiedBladesOfTheNobles';
import { sketchyNobleThug } from '../../sketchyNobleThug';
import { ziLiangName, ziLiangRefuseCleared } from '../ziLiangFlags';

export const dirtiedBladesQuestGiven = 'dirtiedBladesQuestGiven';

export const dirtiedBladesInteraction: TalkCharacterInteraction = {
  event: [
    {
      kind: 'text',
      text: `You find Zi Liang exhausted after what appears to be a battle between him and two other cultivators.`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"Ah, {forename}, it's you. I was just thinking another rat had come to throw themselves to their death."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Are you okay? Who are these people?"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'weary',
              text: `"I'm fine, so far it's nothing but annoying. These guys started off every few days, but now I'm seeing them every few hours." He grunts and stands up, walking to the nearest body.`,
            },
          ],
        },
        {
          text: `"I was warned you might be in trouble, so I rushed over"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `He grins and points at the bodies. "I'm doing better than them at least." He stands up and walks over to the nearest body.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: ziLiangName,
      text: `Tearing off the billowing shady clothing, he points at the chest of the body. "See that insignia? It's just one of two I've seen so far."`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'thoughtful',
      text: `"At first I thought nothing of it, but they just keep coming. And now I don't have the free time to ask around to see who knows who these people are."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I don't know these designs, but I'm sure it'll be useful later"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"It's fine. It's enough that you came when you thought I was in danger. I won't forget this." Standing, he turns and stares behind where you're standing.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'stern',
      text: `"Looks like a couple more fools have been sent to their deaths."`,
    },
    {
      kind: 'speech',
      character: sketchyNobleThug.name,
      pose: 'stern',
      text: `"Give it up, you can't escape no matter how long or how far you run!"`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'angry',
      text: `"I've gotten real fed up with you people, let's handle this quickly and get to Shen Henda, {forename}."`,
    },
    {
      kind: 'combat',
      enemies: [sketchyNobleThug1, sketchyNobleThug2, sketchyNobleThug3],
      victory: [
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'smiling',
          text: `"Excellent! Now let's hurry to the city, we should be a little safer there."`,
        },
      ],
      defeat: [
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'shouting',
          text: `"Run! I'll bait them away, so get to safety. I'll be fine."`,
        },
        {
          kind: 'exit',
        },
      ],
    },
    {
      kind: 'location',
      location: shenHendaCityName,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'weary',
      text: `"Alright, I'm gunna stay cooped up for a bit and think about my options. Thank you for coming to my aid, your worry for me is something I greatly appreciate."`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'thoughtful',
      text: `"I'm also going to try to find more information on my attackers. If you find anything, let me know."`,
    },
    {
      kind: 'quest',
      quest: dirtiedBladesOfTheNobles.name,
    },
    {
      kind: 'flag',
      flag: dirtiedBladesQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'serious',
      text: `"Know that I do not neglect to repay debts, from now on you are my sworn sibling. At any time you need help I will stop at nothing to come help you, like you've done for me today."`,
    },
  ],
  condition: `${dirtiedBladesQuestGiven} == 0 && ${ziLiangRefuseCleared} == 0`,
  notifyCondition: '1',
};
