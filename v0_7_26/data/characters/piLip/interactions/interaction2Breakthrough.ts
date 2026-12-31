import { TalkCharacterInteraction } from '../../../../types/character';
import { piLip2Breakthrough, piLip2Early, piLipName } from '../piLipFlags';

export const interaction2Breakthrough: TalkCharacterInteraction = {
  condition: `(${piLip2Early}) && ${piLip2Breakthrough} == 0`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'laughing',
      text: `"{forename}, I did it! You are looking at a newly broken through <rlm>Meridian Opening</rlm> cultivator." Pi Lip says, with a wide smile and a flourish.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Thank you for your help along the way, you're a good friend. Oh, and I figured out some more crafting techniques while I was at it, so take a look if you're interested."`,
    },
    {
      kind: 'flag',
      flag: piLip2Breakthrough,
      value: '1',
      global: true,
    },
  ],
};
