import { GiftCharacterInteraction } from '../../../../types/character';
import { beishiJiAidFlag, beishiJiName } from '../beishiJiFlags';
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
          character: beishiJiName,
          amount: '2',
        },
        {
          kind: 'flag',
          flag: beishiJiAidFlag,
          value: `${beishiJiAidFlag} + ${aidBoost * 2}`,
          global: true,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'startled',
          text: `"Wait, this is the refined version! {forename}, you're really spoiling me. Thank you so much!"`,
        },
      ]
    : undefined,
  veryImprovedItem: veryImprovedItem,
  veryImprovedAcceptSteps: veryImprovedItem
    ? [
        {
          kind: 'approval',
          character: beishiJiName,
          amount: '3',
        },
        {
          kind: 'flag',
          flag: beishiJiAidFlag,
          value: `${beishiJiAidFlag} + ${aidBoost * 3}`,
          global: true,
        },
        {
          kind: 'speech',
          character: beishiJiName,
          pose: 'startled',
          text: `"Is this the sublime version?! {forename}, I don't even know how to respond. This is incredible, thank you!"`,
        },
      ]
    : undefined,
  introSteps: [
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'blushing',
      text:
        amount > 1
          ? tr(
              '"You\'re offering a gift? I seem to always be on the receiving end with you. I <i>have</i> been needing some <itm>{itemName}</itm>. I\'d be extremely happy if you had any."',
              { itemName: item },
            )
          : tr(
              '"You\'re offering a gift? I seem to always be on the receiving end with you. I <i>have</i> been needing a <itm>{itemName}</itm>. I\'d be extremely happy if you had any."',
              { itemName: item },
            ),
    },
  ],
  acceptSteps: [
    {
      kind: 'approval',
      character: beishiJiName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: beishiJiAidFlag,
      value: `${beishiJiAidFlag} + ${aidBoost}`,
      global: true,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'smiling',
      text: `"You're the best! This is just what I need {forename}! Thank you!"`,
    },
  ],
  declineSteps: [
    {
      kind: 'speech',
      character: beishiJiName,
      text: `"Oh well, everything can't just be handed to you, right {forename}?"`,
    },
  ],
});
