import { AidBreakthroughCharacterInteraction, ItemDesc, RemoveItemStep } from '../../../../types';
import { beishiJiAidFlag, beishiJiName } from '../beishiJiFlags';

export const createAidBreakthroughInteraction = (
  nextMonthFlag: string,
  introText: string,
  items: {
    item: ItemDesc;
    amount: number;
    alternates?: ItemDesc[];
  }[],
): AidBreakthroughCharacterInteraction => ({
  condition: '1',
  steps: [
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'blushing',
      text: introText,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here you go"`,
          condition: {
            kind: 'multiple',
            conditions: items.map((e) => ({
              kind: 'item',
              item: e.item,
              alternates: e.alternates,
              amount: e.amount,
            })),
          },
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'smiling',
              text: `"Thank you. I'll make sure to put it to good use."`,
            },
            ...items.map(
              (e): RemoveItemStep => ({
                kind: 'removeItem',
                item: e.item,
                alternates: e.alternates,
                amount: '' + e.amount,
              }),
            ),
            {
              kind: 'flag',
              flag: beishiJiAidFlag,
              value: `((${nextMonthFlag}) - (month + (realm*3+realmProgress)))/2 + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: beishiJiName,
              amount: '4',
            },
            {
              kind: 'setAidBreakthroughCooldown',
              character: beishiJiName,
              cooldown: '3',
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'smiling',
              text: `"I'll go into seclusion to breakthrough! See you soon, {forename}."`,
            },
          ],
        },
        {
          text: `"Sorry, I can't help you right now"`,
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'worried',
              text: `"That's fine. I'll just put in more effort to catch up."`,
            },
          ],
        },
      ],
    },
  ],
});
