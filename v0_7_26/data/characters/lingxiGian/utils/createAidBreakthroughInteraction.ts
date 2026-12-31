import { AidBreakthroughCharacterInteraction, ItemDesc, RemoveItemStep } from '../../../../types';
import { lingxiGianAidFlag, lingxiGianName } from '../lingxiGianFlags';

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
      character: lingxiGianName,
      pose: 'thoughtful',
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
              character: lingxiGianName,
              text: `"Hmph. Thank you. I'll make sure to put it to good use."`,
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
              flag: lingxiGianAidFlag,
              value: `(${nextMonthFlag}) - (month + (realm*3+realmProgress)) + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: lingxiGianName,
              amount: '4',
            },
            {
              kind: 'setAidBreakthroughCooldown',
              character: lingxiGianName,
              cooldown: '3',
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"You may leave now, {forename}. I have work to do."`,
            },
          ],
        },
        {
          text: `"Sorry, I can't help you right now"`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"That's fine. I had no real need for handouts. I will continue to work hard on my own."`,
            },
          ],
        },
      ],
    },
  ],
});
