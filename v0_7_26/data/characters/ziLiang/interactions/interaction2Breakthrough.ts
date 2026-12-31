import { TalkCharacterInteraction } from '../../../../types/character';
import { ziLiang2Early, ziLiangName } from '../ziLiangFlags';

export const interaction2Breakthrough: TalkCharacterInteraction = {
  condition: `(${ziLiang2Early})`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"{forename}, I've done it! After all these years I've finally broken through to <rlm>Meridian Opening</rlm>. After over a decade I thought I was never going to progress."`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"Thank you for your help. Until I met you, I had very little hope in my cultivation. I can't thank you enough."`,
    },
  ],
};
