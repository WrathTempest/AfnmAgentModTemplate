import { TalkCharacterInteraction } from '../../../../types';
import { beishiJiName } from '../beishiJiFlags';

export const interaction5Breakthrough: TalkCharacterInteraction = {
  condition: `1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'laughing',
      text: `"{forename}, I did it! You are friends with a new <rlm>Pillar Creation</rlm> cultivator." ${beishiJiName} says with a wide smile.`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'smiling',
      text: `"Ever since meeting you my life has been turned completely around! Look at me, I've even made it to <rlm>Pillar Creation</rlm>!"`,
    },
  ],
};
