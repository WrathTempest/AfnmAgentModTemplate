import { TalkCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { piLipName } from '../piLipFlags';
import { piLipRekindleChoice } from './piLipRekindleInteraction';
import { doNotDisturbOff } from '../utils/goAwayInteractionSteps';

const loversPath = `${getRelPathFlag(piLipName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(piLipName, 'sworn')} == 1`;

export const interaction4Early: TalkCharacterInteraction = {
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
        {
          text: `"Any advice on progressing through the Core Formation realm?"`,
          showCondition: 'realm == 4',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"I'm no expert, but I think you need to focus on compressing your core. There are a couple of public altars, but each one can only be used once. You'll need to find more if you want to reach Pillar Creation."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `He shrugs. "As to where you can find those, your guess is as good as mine."`,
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
