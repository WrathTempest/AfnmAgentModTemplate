import { TalkCharacterInteraction } from '../../../../types';
import { aeiMaName } from '../aeiMaFlags';

export const interaction5Breakthrough: TalkCharacterInteraction = {
  condition: `1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'laughing',
      text: `"{forename}, I did it! You are friends with a new <rlm>Pillar Creation</rlm> cultivator." ${aeiMaName} says with a wide smile and a flourish.`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'smiling',
      text: `"Who would have ever thought we'd get this far on the path of cultivation. Thanks for all you've done to help {forename}. If you need anything, I'll always be there."`,
    },
  ],
};
