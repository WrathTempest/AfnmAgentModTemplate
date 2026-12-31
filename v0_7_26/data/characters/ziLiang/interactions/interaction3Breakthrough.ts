import { TalkCharacterInteraction } from '../../../../types/character';
import { ziLiang3Early, ziLiangName } from '../ziLiangFlags';

export const interaction3Breakthrough: TalkCharacterInteraction = {
  condition: `(${ziLiang3Early})`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"{forename}, I've done it! After all these years I've finally broken through to <rlm>Qi Condensation</rlm>. Ever since meeting you, my progress has been leaps and bounds beyond anything I thought possible. Your assistance is unmatched."`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"Thank you for your help, until I met you, I had very little hope in my cultivation. I can't thank you enough."`,
    },
  ],
};
