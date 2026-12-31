import { GiftCharacterInteraction } from '../../../../types/character';
import { jiaohuaLinAidFlag, jiaohuaLinName } from '../jiaohuaLinFlags';
import { tr } from '../../../../util/translation';

export const createGiftInteraction = (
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
          character: jiaohuaLinName,
          amount: '2',
        },
        {
          kind: 'flag',
          flag: jiaohuaLinAidFlag,
          value: `${jiaohuaLinAidFlag} + ${aidBoost * 2}`,
          global: true,
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'smiling',
          text: `"Oh, this is the finest quality! How unexpected, {forename}. I shall treasure this more than you know."`,
        },
      ]
    : undefined,
  veryImprovedItem: veryImprovedItem,
  veryImprovedAcceptSteps: veryImprovedItem
    ? [
        {
          kind: 'approval',
          character: jiaohuaLinName,
          amount: '3',
        },
        {
          kind: 'flag',
          flag: jiaohuaLinAidFlag,
          value: `${jiaohuaLinAidFlag} + ${aidBoost * 3}`,
          global: true,
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'startled',
          text: `"This is sublime! Even by royal standards, this is exceptional, {forename}. You are spoiling me!"`,
        },
      ]
    : undefined,
  introSteps: [
    {
      kind: 'speech',
      character: jiaohuaLinName,
      text:
        amount > 1
          ? tr(
              '"A gift? Well, even a princess such as I has desires. I would treasure some <itm>{itemName}</itm>. It would look just perfect in my collection."',
              { itemName: item },
            )
          : tr(
              '"A gift? Well, even a princess such as I has desires. I would treasure a <itm>{itemName}</itm>. It would look just perfect in my collection."',
              { itemName: item },
            ),
    },
  ],
  acceptSteps: [
    {
      kind: 'approval',
      character: jiaohuaLinName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: jiaohuaLinAidFlag,
      value: `${jiaohuaLinAidFlag} + ${aidBoost}`,
      global: true,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `"Oh, this is fantastic {forename}, thank you! It's going to look just amazing when I put it in the display."`,
    },
  ],
  declineSteps: [
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `"Not to worry, another time maybe. Goodbye, {forename}."`,
    },
  ],
});
