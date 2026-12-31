import { AidBreakthroughCharacterInteraction, ItemDesc, RemoveItemStep } from '../../../../types';
import { ziLiangAidFlag, ziLiangName } from '../ziLiangFlags';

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
      character: ziLiangName,
      pose: 'serious',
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
              character: ziLiangName,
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
              flag: ziLiangAidFlag,
              value: `((${nextMonthFlag}) - (month + (realm*3+realmProgress)))/2 + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: ziLiangName,
              amount: '4',
            },
            {
              kind: 'setAidBreakthroughCooldown',
              character: ziLiangName,
              cooldown: '3',
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Right, I'll go breakthrough! See you soon, {forename}."`,
            },
          ],
        },
        {
          text: `"Sorry, I can't help you right now"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shrugging',
              text: `"That's fine. I'll just have to work harder to catch up to you."`,
            },
          ],
        },
      ],
    },
  ],
});
