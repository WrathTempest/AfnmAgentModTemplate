import { TalkCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { aeiMaName } from '../aeiMaFlags';
import { aeiMaRekindleChoice } from './aeiMaRekindleInteraction';

const loversPath = `${getRelPathFlag(aeiMaName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(aeiMaName, 'sworn')} == 1`;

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
              text: `Aei Ma is mid-form when she sees you, qi flickering around her fists. She breaks stance immediately, closing the distance between you.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'sensuous',
              text: `"Hey you." She bumps her shoulder against yours. "Miss me?"`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Aei Ma pauses her training forms as you approach, settling into a relaxed stance and wiping the sweat from her brow.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"{forename}! Good timing. What's on your mind?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `You find ${aeiMaName} deep in focused meditation, slowly moving through a flowing series of poses, qi surging around her as she does. At your approach, she pauses and opens her eyes, and flashes you a smile.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"{forename}, hi. What's up?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Any advice for advancing?"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"Just fight, fight, and fight some more. Stronger foes, harder challenges, that's what will push you to the peak, and beyond. If you want specific advice, I'd suggest exploring the ruins around the wastes. I hear some of them have altars inside, and you'll need those if you want to compress your core to its limit."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"If that's not your style, go talk to Pi Lip. I'm sure he'll have a different perspective that might suit you."`,
            },
          ],
        },
        aeiMaRekindleChoice,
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
                      character: aeiMaName,
                      pose: 'smiling',
                      text: `"Alright. Come find me later." She squeezes your hand before turning back to her forms.`,
                    },
                  ],
                },
                {
                  condition: swornPath,
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'serious',
                      text: `"Stay sharp out there, {brother/sister}."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'smiling',
                      text: `"Take care. See you around."`,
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
