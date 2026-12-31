import { TalkCharacterInteraction } from '../../../../types/character';
import { jiaohuaLinName } from '../jiaohuaLinFlags';

export const interaction5Breakthrough: TalkCharacterInteraction = {
  condition: `1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smug',
      text: `"{forename}, I progressed recently. You are looking at a newly broken through <rlm>Pillar Creation</rlm> cultivator." She tilts her chin up, bright-eyed.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'thoughtful',
      text: `"After condensing my cores, I kept condensing my qi as far as possible, so I could break through straight to the Late strata. Impressive, I know."`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `"Your help has been essential in the mystical region research, and with my breakthrough exploring even more treacherous zones has become much easier. Speak to me if you need more keys."`,
    },
  ],
};
