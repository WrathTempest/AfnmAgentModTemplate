import { TalkCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { ziLiangName } from '../ziLiangFlags';
import { xiezi } from '../../../monsters/coreFormation/xiezi';
import { ziLiangRekindleChoice } from './ziLiangRekindleInteraction';

const loversPath = `${getRelPathFlag(ziLiangName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(ziLiangName, 'sworn')} == 1`;

export const interaction5Early: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `Zi Liang looks up from a stack of request fliers the moment you approach, his face brightening.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Hey, I'm glad you're here." He sets the papers aside. "You come first."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Zi Liang glances up from his papers and shifts over, making room for you to sit beside him.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"{forename}! Come sit. What's going on?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `You find ${ziLiangName} sifting through request fliers and other papers while thinking about something.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Hey {forename}, good to see you. What brings you?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Some of those requests have my name on them."`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              text: `Zi Liang turns three fliers face-up. Each begins with "Senior {forename}," written in a different hand. "Those all arrived today. You've become the person people ask for when nobody else can help." He places them at the top of the stack. "Good. We need one."`,
            },
          ],
        },
        {
          text: `"I just saw you and decided to say hello."`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'laughing',
              text: `"Ha, quite the free time you have, huh. Don't you have cultivation to be focusing on, oh great sect disciple?" He says with a warm smile.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              text: `"Actually, if you have the free time, might I suggest the request boards in the nearby villages? They all could certainly use the help."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"And who knows, maybe you'll run into me on a request and we can work together!" He says with a laugh.`,
            },
          ],
        },
        {
          text: `"What have you got there?"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"Letters, from friends around the area. Oh, and a request I'm working on. A tough looking ${xiezi.name} has been spotted. I just finished a caravan trip and those friends are passing through the area, so I can't just let them run into it."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'laughing',
              text: `"My friend is a weird one, but he sure knows how to drink, so I'd miss a late night pal!" He says while chuckling.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Anyway, I best get going. The sooner I handle this, the more at ease I'll be. Take care!"`,
            },
          ],
        },
        ziLiangRekindleChoice,
        {
          text: `"Nothing for now"`,
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: loversPath,
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      pose: 'worried',
                      text: `"Alright." He catches your hand as you turn to leave. "Be safe out there. For me."`,
                    },
                  ],
                },
                {
                  condition: swornPath,
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      pose: 'smiling',
                      text: `"Watch yourself out there, {brother/sister}. I'll see you soon."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      text: `"Odd... I'll be seeing you another time then. Be well."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
