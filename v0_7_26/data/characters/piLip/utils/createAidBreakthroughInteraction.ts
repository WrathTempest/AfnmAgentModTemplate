import { AidBreakthroughCharacterInteraction, ItemDesc, RemoveItemStep } from '../../../../types';
import { piLipName, piLipAidFlag } from '../piLipFlags';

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
      character: piLipName,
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
              character: piLipName,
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
              flag: piLipAidFlag,
              value: `(${nextMonthFlag}) - (month + (realm*3+realmProgress)) + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: piLipName,
              amount: '4',
            },
            {
              kind: 'setAidBreakthroughCooldown',
              character: piLipName,
              cooldown: '3',
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'laughing',
              text: `"Right, I'll go breakthrough! See you soon, {forename}."`,
            },
          ],
        },
        {
          text: `"Sorry, I can't help you right now"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `"That's fine. I'll just have to work harder to catch up to you."`,
            },
          ],
        },
      ],
    },
  ],
});
