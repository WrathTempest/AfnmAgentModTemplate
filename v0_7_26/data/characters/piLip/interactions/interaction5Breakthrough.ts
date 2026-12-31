import { TalkCharacterInteraction } from '../../../../types/character';
import { piLipName } from '../piLipFlags';

export const interaction5Breakthrough: TalkCharacterInteraction = {
  condition: `1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'laughing',
      text: `"{forename}, I did it! You are looking at a newly broken through <rlm>Pillar Creation</rlm> cultivator." Pi Lip says, with a wide smile and a flourish.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Thank you for your help along the way, you're a good friend. Oh, and I figured out some more crafting techniques while I was at it, so take a look if you're interested."`,
    },
  ],
};
