import { TalkCharacterInteraction } from '../../../../types/character';
import { gaoyuPlateauName } from '../../../locations/locationNames';
import { aeiMaName } from '../aeiMaFlags';

export const interaction2Early: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${aeiMaName} deep in focused meditation, slowly moving through a flowing series of poses, qi surging around her as she does. At your approach, she pauses and opens her eyes, and flashes you a smile.`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'smiling',
      text: `"{forename}, hi. What's up?"`,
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
              text: `"Just fight, fight, and fight some more. Stronger foes, harder challenges, that's what will push you to the peak, and beyond. If you want specific advice, I'd suggest heading up the ${gaoyuPlateauName} and above. That's where the qi is strongest for our realm."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"If that's not your style, go talk to Pi Lip. I'm sure he'll have a different perspective that might suit you."`,
            },
          ],
        },
        {
          text: 'Nothing for now',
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
};
