import { AidBreakthroughCharacterInteraction, ItemDesc, RemoveItemStep } from '../../../../types';
import { jiaohuaLinAidFlag, jiaohuaLinName } from '../jiaohuaLinFlags';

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
      character: jiaohuaLinName,
      pose: 'smiling',
      text: introText,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here you are"`,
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
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Perfect! I could've simply asked my family, but the wait to be given resources is ridiculous. I'm the only one they should bother raising anyway, so what is the point in making me wait?"`,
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
              flag: jiaohuaLinAidFlag,
              value: `(${nextMonthFlag}) - (month + (realm*3+realmProgress)) + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '4',
            },
            {
              kind: 'setAidBreakthroughCooldown',
              character: jiaohuaLinName,
              cooldown: '3',
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"I'll go and utilize this now then. When I return, we can redouble our efforts in the tomb, and go deeper!"`,
            },
          ],
        },
        {
          text: `"Sorry, I can't help you right now"`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"Oh is that so? I'll just have one of my more capable helpers lend me them then."`,
            },
          ],
        },
      ],
    },
  ],
});
