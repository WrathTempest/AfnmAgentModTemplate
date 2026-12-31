import { TalkCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { researchCampName } from '../../../locations/locationNames';
import { piLipName } from '../piLipFlags';
import { piLipRekindleChoice } from './piLipRekindleInteraction';
import { doNotDisturbOff } from '../utils/goAwayInteractionSteps';

const loversPath = `${getRelPathFlag(piLipName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(piLipName, 'sworn')} == 1`;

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
              text: `Pi Lip is bent over his workbench, fingers moving with steady precision. He notices you before you speak, glancing up with a warmth that softens his focused expression.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'sensuous',
              text: `"Hey." He sets down his tools and gives you his full attention. "I was hoping you'd come by."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Pi Lip waves you over to the workbench without looking up, making room beside him.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Good to see you, {brother/sister}. What's on your mind?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `You find ${piLipName} hunched over a workbench, an eclectic assortment of materials scattered out before him. As you approach, he looks up and flashes you a smile.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Hi there, {forename}. What's up?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I've reached Life Flourishing now."`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `Pi Lip drags the spare stool around to his side of the workbench. "Then you work over here from now on. Bring me a Life Flourishing recipe, and we'll make it together."`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Core Formation realm?"`,
          showCondition: 'realm == 4',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"I'm no expert, but I believe you need to focus on compressing your core. There are a couple of public altars, but each one can only be used once. You'll need to find more if you want to reach Pillar Creation."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"The sect has a reserved altar or two, and my journey to the ${researchCampName} led me to learning that some altars are within ruins out there. Maybe try those?"`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Pillar Creation realm?"`,
          showCondition: 'realm == 5',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"My time spent with the Forgelord gave me some insights. He talked often about finding his inner balance, and maintaining stability. When I asked what he meant, he would usually just smile and say 'With the right shards, you can do anything.'"`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `He shrugs. "It was a bit cryptic then, but now I look back and know he was speaking of pillar shards. From what I've gleaned, crafting new shards is an area success is rarely found. Maybe I can change that..."`,
            },
          ],
        },
        piLipRekindleChoice,
        doNotDisturbOff(),
        {
          text: 'Nothing for now',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: loversPath,
                  children: [
                    {
                      kind: 'speech',
                      character: piLipName,
                      pose: 'worried',
                      text: `"Alright." He reaches out and straightens your collar. "Be careful out there."`,
                    },
                  ],
                },
                {
                  condition: swornPath,
                  children: [
                    {
                      kind: 'speech',
                      character: piLipName,
                      pose: 'smiling',
                      text: `"Stay safe, {brother/sister}. I'll be here if you need anything."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: piLipName,
                      pose: 'smiling',
                      text: `"Well, take care of yourself then, and I'll see you around."`,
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
