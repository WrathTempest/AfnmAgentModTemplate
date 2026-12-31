import { GiftCharacterInteraction } from '../../../../types';
import { tr } from '../../../../util/translation';
import { moHaolangAidFlag, moHaolangName } from '../moHaolangFlags';

export const moHaolangCreateGiftInteraction = (
  item: string,
  amount: number,
  aidBoost: number,
  improvedItem?: string,
  veryImprovedItem?: string,
): GiftCharacterInteraction => ({
  condition: '1',
  key: item + amount,
  item: item,
  amount: amount,
  improvedItem: improvedItem,
  improvedAcceptSteps: improvedItem
    ? [
        {
          kind: 'approval',
          character: moHaolangName,
          amount: '2',
        },
        {
          kind: 'flag',
          flag: moHaolangAidFlag,
          value: `${moHaolangAidFlag} + ${aidBoost * 2}`,
          global: true,
        },
        {
          kind: 'speech',
          character: moHaolangName,
          pose: 'offering',
          text: `"This is the improved version. I'll admit, I didn't expect this from you, {forename}. It won't go to waste."`,
        },
      ]
    : undefined,
  veryImprovedItem: veryImprovedItem,
  veryImprovedAcceptSteps: veryImprovedItem
    ? [
        {
          kind: 'approval',
          character: moHaolangName,
          amount: '3',
        },
        {
          kind: 'flag',
          flag: moHaolangAidFlag,
          value: `${moHaolangAidFlag} + ${aidBoost * 3}`,
          global: true,
        },
        {
          kind: 'speech',
          character: moHaolangName,
          pose: 'startled',
          text: `"The sublime version? I genuinely don't know how you managed this, {forename}. This is worth more than you probably realise."`,
        },
      ]
    : undefined,
  introSteps: [
    {
      kind: 'speech',
      character: moHaolangName,
      text: tr(
        "A gift? I don't <i>need</i> anything from you. I'd like {conditional_value} {item}. If you've got {conditional_value}, then I'd be impressed.",
        {
          conditional_value:
            amount > 1 ? tr('some', {}, 'gift-count') : tr('one', {}, 'gift-count'),
          item: `<itm>${item}</itm>`,
        },
      ),
    },
  ],
  acceptSteps: [
    {
      kind: 'approval',
      character: moHaolangName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: moHaolangAidFlag,
      value: `${moHaolangAidFlag} + ${aidBoost}`,
      global: true,
    },
    {
      kind: 'speech',
      character: moHaolangName,
      pose: 'startled',
      text: `"Color me surprised {forename}. I'm not sure how you got this, but I'll put this to good use, thank you."`,
    },
  ],
  declineSteps: [
    {
      kind: 'speech',
      character: moHaolangName,
      pose: 'stern',
      text: `"Can't say I'm shocked. Now be on your way, I'm rather busy."`,
    },
  ],
});
