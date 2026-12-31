import { TalkCharacterInteraction } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';

export const interaction2Breakthrough: TalkCharacterInteraction = {
  condition: `1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'laughing',
      text: `"{forename}, I did it! You are looking at a newly broken through <rlm>Meridian Opening</rlm> cultivator." ${aeiMaName} says, with a wide smile and a flourish.`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'smiling',
      text: `"Thank you for your help along the way, you are a good friend. If there's ever anything I can do for you, just ask. I will always be willing to help."`,
    },
  ],
};
