import { TalkCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { piLip3Mid, piLipName } from '../piLipFlags';
import { piLipRekindleChoice } from './piLipRekindleInteraction';
import { doNotDisturbOff } from '../utils/goAwayInteractionSteps';

const loversPath = `${getRelPathFlag(piLipName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(piLipName, 'sworn')} == 1`;

export const interaction3Mid: TalkCharacterInteraction = {
  condition: piLip3Mid,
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
          text: `"Any advice on progressing through the Qi Condensation realm?"`,
          showCondition: 'realm == 3',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"I would suggest finding a better condensation art than the natural one you have for breaking through. From what I hear, the sect has developed quite the powerful one, available for purchase in the Favour Exchange. Also get yourself to the Tomb of Lu Bu Lin. There you can get enchantments to enhance your art, and make it more powerful. I hear you can still enchant it further once you break through, but make sure your foundations are firm is always important."`,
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
                      pose: 'blushing',
                      text: `"Alright." He catches your wrist and gives it a gentle squeeze. "Don't be a stranger."`,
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
