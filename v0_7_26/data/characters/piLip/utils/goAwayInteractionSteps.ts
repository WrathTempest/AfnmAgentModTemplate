import { ChoiceStepChoice } from '../../../../types';
import { piLipName } from '../piLipFlags';

export const doNotDisturbOff = (): ChoiceStepChoice => ({
  text: 'I am free to help you now!',
  showCondition: `piLipDoNotDisturb == 1`,
  children: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Really? That's great! Glad to have you back."`,
    },
    {
      kind: 'flag',
      flag: 'piLipDoNotDisturb',
      value: '0',
      global: true,
    },
  ],
});

export const doNotDisturbOn = (): ChoiceStepChoice => ({
  text: `Ask him to stop his requests.`,
  recapMetric: 'piLipRequestsDeclined',
  children: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Oh, that's no problem {forename}. Talk to me if you want to help!"`,
    },
    {
      kind: 'flag',
      flag: 'piLipDoNotDisturb',
      value: '1',
      global: true,
    },
    {
      kind: 'exit',
    },
  ],
});
