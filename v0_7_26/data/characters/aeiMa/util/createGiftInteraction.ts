import { GiftCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { aeiMaAidFlag, aeiMaName } from '../aeiMaFlags';
import { tr } from '../../../../util/translation';

const loversPath = `${getRelPathFlag(aeiMaName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(aeiMaName, 'sworn')} == 1`;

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
          character: aeiMaName,
          amount: '2',
        },
        {
          kind: 'flag',
          flag: aeiMaAidFlag,
          value: `${aeiMaAidFlag} + ${aidBoost * 2}`,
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
                  character: aeiMaName,
                  pose: 'smiling',
                  text: `"You went and found me a better one." She grabs your collar and pulls you in for a quick kiss. "You're too good to me."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: aeiMaName,
                  text: `"Better quality than I asked for? That's my {brother/sister}. Always going the extra mile."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: aeiMaName,
                  pose: 'startled',
                  text: `"This is even better than what I asked for. Where did you find this quality, {forename}? I'm impressed. Thank you."`,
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
          character: aeiMaName,
          amount: '3',
        },
        {
          kind: 'flag',
          flag: aeiMaAidFlag,
          value: `${aeiMaAidFlag} + ${aidBoost * 3}`,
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
                  character: aeiMaName,
                  pose: 'thoughtful',
                  text: `"Where did you even find this?" She turns it over in her hands, then looks at you. "I don't deserve you, {forename}."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: aeiMaName,
                  pose: 'smiling',
                  text: `"This is incredible, {brother/sister}. I owe you one. A big one."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: aeiMaName,
                  pose: 'startled',
                  text: `"This is the finest quality I've ever seen. Where did you get this, {forename}? I'm truly speechless. Thank you."`,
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
              character: aeiMaName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"For me?" She grins. "You know what I could really use? Some <itm>{itemName}</itm>. Think you can manage that?"',
                      { itemName: item },
                    )
                  : tr(
                      '"For me?" She grins. "You know what I could really use? A <itm>{itemName}</itm>. Think you can manage that?"',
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
              character: aeiMaName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"A gift? You\'re looking out for me, huh? I could use some <itm>{itemName}</itm> if you can get your hands on them."',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift? You\'re looking out for me, huh? I could use a <itm>{itemName}</itm> if you can get your hands on one."',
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
              character: aeiMaName,
              text:
                amount > 1
                  ? tr(
                      '"A gift? Well, travelling outside the sect doesn\'t give me much time for shopping, and I could really do with some <itm>{itemName}</itm>."',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift? Well, travelling outside the sect doesn\'t give me much time for shopping, and I could really do with a <itm>{itemName}</itm>."',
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
      character: aeiMaName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: aeiMaAidFlag,
      value: `${aeiMaAidFlag} + ${aidBoost}`,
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
              character: aeiMaName,
              pose: 'smiling',
              text: `"Exactly what I needed." She bumps her hip against yours. "Thanks, {forename}."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Right on. I knew I could count on you, {brother/sister}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Perfect! Just what I've been needing. Thank you so much for this, {forename}."`,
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
              character: aeiMaName,
              pose: 'shrugging',
              text: `"No? Alright." She shrugs. "You'll make it up to me later."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"No worries. Next time, then."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"Ah, that's a shame. Maybe some other time?"`,
            },
          ],
        },
      ],
    },
  ],
});
