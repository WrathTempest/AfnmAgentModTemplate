import { TalkCharacterInteraction } from '../../../../types/character';
import { ziLiangName } from '../ziLiangFlags';

export const interaction5Breakthrough: TalkCharacterInteraction = {
  condition: `1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"{forename}, I've done it! After all these years I've finally broken through to <rlm>Pillar Creation</rlm>. Ever since meeting you, my progress has been leaps and bounds beyond anything I thought possible. Your assistance is unmatched."`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"Never in my wildest dreams did I think I'd progress to this state {forename}. I can't thank you enough."`,
    },
  ],
};
