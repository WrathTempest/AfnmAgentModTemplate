import { GiftCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { tr } from '../../../../util/translation';
import { ziLiangAidFlag, ziLiangName } from '../ziLiangFlags';

const loversPath = `${getRelPathFlag(ziLiangName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(ziLiangName, 'sworn')} == 1`;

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
          character: ziLiangName,
          amount: '2',
        },
        {
          kind: 'flag',
          flag: ziLiangAidFlag,
          value: `${ziLiangAidFlag} + ${aidBoost * 2}`,
          global: true,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: loversPath,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'smiling',
                  text: `"The enhanced version?" He looks at you with that steady warmth of his. "You didn't have to do that. But I'm glad you did."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'smiling',
                  text: `"Better than I asked for, {brother/sister}. You always come through. I owe you one."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'startled',
                  text: `"You brought the enhanced version? This is far more than I asked for, {forename}. I'm truly grateful."`,
                },
              ],
            },
          ],
        },
      ]
    : undefined,
  veryImprovedItem: veryImprovedItem,
  veryImprovedAcceptSteps: veryImprovedItem
    ? [
        {
          kind: 'approval',
          character: ziLiangName,
          amount: '3',
        },
        {
          kind: 'flag',
          flag: ziLiangAidFlag,
          value: `${ziLiangAidFlag} + ${aidBoost * 3}`,
          global: true,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: loversPath,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'smiling',
                  text: `"Sublime quality." He holds it carefully, then looks at you. "You spoil me, {forename}. I mean it."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'startled',
                  text: `"Sublime quality, {brother/sister}. I've never seen anything like it. You have my word I'll put it to good use."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'startled',
                  text: `"The sublime version, {forename}? I've never held one before. This is an extraordinary gift. Thank you."`,
                },
              ],
            },
          ],
        },
      ]
    : undefined,
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"A gift?" His eyes soften. "Actually, I have been looking for some <itm>{itemName}</itm>. You always seem to know."',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift?" His eyes soften. "Actually, I have been looking for a <itm>{itemName}</itm>. You always seem to know."',
                      { itemName: item },
                    ),
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"A gift, {brother/sister}? I could use some <itm>{itemName}</itm> for the road, if you can spare them."',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift, {brother/sister}? I could use a <itm>{itemName}</itm> for the road, if you can spare one."',
                      { itemName: item },
                    ),
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text:
                amount > 1
                  ? tr(
                      '"You\'re offering a gift? Incidentally I have been needing some <itm>{itemName}</itm>. I\'d be grateful if you had any."',
                      { itemName: item },
                    )
                  : tr(
                      '"You\'re offering a gift? Incidentally I have been needing a <itm>{itemName}</itm>. I\'d be grateful if you had any."',
                      { itemName: item },
                    ),
            },
          ],
        },
      ],
    },
  ],
  acceptSteps: [
    {
      kind: 'approval',
      character: ziLiangName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: ziLiangAidFlag,
      value: `${ziLiangAidFlag} + ${aidBoost}`,
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"This is exactly what I needed." He takes it, his hand lingering on yours. "Thank you, {forename}."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Much appreciated, {brother/sister}. This will go a long way."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Ah excellent! This will assist me greatly, {forename}. Thank you!"`,
            },
          ],
        },
      ],
    },
  ],
  declineSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shrugging',
              text: `"That's alright." He shrugs. "Just seeing you was enough."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shrugging',
              text: `"No problem. Another time, {brother/sister}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shrugging',
              text: `"Well that's too bad, maybe in the future?"`,
            },
          ],
        },
      ],
    },
  ],
});
