import { TalkCharacterInteraction } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';

export const interaction4Breakthrough: TalkCharacterInteraction = {
  condition: `1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'smug',
      text: `"{forename}, you have the honour to witness a <rlm>Core Formation</rlm> cultivator." ${lingxiGianName} says, her face cool. "I pushed straight through to Late, as expected."`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      text: `"I just wanted to inform you. Now, I'll be on my way."`,
    },
  ],
};
