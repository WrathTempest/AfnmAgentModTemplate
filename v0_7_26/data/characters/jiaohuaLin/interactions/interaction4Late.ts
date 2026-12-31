import { TalkCharacterInteraction } from '../../../../types/character';
import { jiaohuaLinName } from '../jiaohuaLinFlags';

export const interaction4Late: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${jiaohuaLinName} idly playing with her hair, twirling the golden locks around one finger as she looks off into the distance. As you approach, she turns to you with a warm smile.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `"Good to see you, {forename}. How can I help?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Any advice on progressing through the Core Formation realm?"`,
          showCondition: 'realm == 4',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Oh, a perfect breakthrough? Ambitious! You'll want to be careful what altars you tackle. The qi they impart on your core will be multiplied by how many compressions you've completed, so altars that may have been trivial can become overwhelming."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"And remember, each altar can only be used once. You'll need to find a new one for every compression, so keep exploring."`,
            },
          ],
        },
        {
          text: 'Nothing for now',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"See you later then, {forename}."`,
            },
          ],
        },
      ],
    },
  ],
};
