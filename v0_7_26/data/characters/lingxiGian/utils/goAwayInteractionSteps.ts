import { ChoiceStepChoice } from '../../../../types';
import { lingxiGianName } from '../lingxiGianFlags';

export const doNotDisturbOff = (): ChoiceStepChoice => ({
  text: 'I am free to help you now!',
  showCondition: `lingxiDoNotDisturb == 1`,
  children: [
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'smug',
      text: `"You finally decided to be useful? Took you long enough, {forename}."`,
    },
    {
      kind: 'flag',
      flag: 'lingxiDoNotDisturb',
      value: '0',
      global: true,
    },
  ],
});

export const doNotDisturbOn = (): ChoiceStepChoice => ({
  text: `Ask her to stop her requests.`,
  children: [
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'angry',
      text: `"Fine! If you can't provide them, I'll just ask someone else. If you change your mind and decide to be useful, then talk to me."`,
    },
    {
      kind: 'flag',
      flag: 'lingxiDoNotDisturb',
      value: '1',
      global: true,
    },
    {
      kind: 'exit',
    },
  ],
});
