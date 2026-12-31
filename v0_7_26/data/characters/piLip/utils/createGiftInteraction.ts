import { GiftCharacterInteraction } from '../../../../types/character';
import { EventStep } from '../../../../types/event';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { tr } from '../../../../util/translation';
import { piLipAidFlag, piLipName } from '../piLipFlags';

const loversPath = `${getRelPathFlag(piLipName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(piLipName, 'sworn')} == 1`;

export const createGiftInteraction = (
  item: string,
  amount: number,
  aidBoost: number,
  craftImprovement?: number,
  craftImprovementFlag?: string,
  improvedItem?: string,
  veryImprovedItem?: string,
  improvedItems?: string[],
  veryImprovedItems?: string[],
): GiftCharacterInteraction => ({
  condition: '1',
  key: item + amount,
  item: item,
  amount: amount,
  improvedItem: improvedItem,
  improvedItems: improvedItems,
  improvedAcceptSteps: improvedItem
    ? [
        {
          kind: 'approval',
          character: piLipName,
          amount: '2',
        },
        {
          kind: 'flag',
          flag: piLipAidFlag,
          value: `${piLipAidFlag} + ${aidBoost * 2}`,
          global: true,
        },
        ...(craftImprovement
          ? ([
              {
                kind: 'flag',
                flag: craftImprovementFlag,
                value: `${craftImprovementFlag} + ${craftImprovement * 2}`,
                global: true,
              },
            ] as EventStep[])
          : []),
        {
          kind: 'conditional',
          branches: [
            {
              condition: loversPath,
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'blushing',
                  text: `"The improved version?" He turns it over in his hands, then looks at you. "You always know exactly what I need. Come here."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'smiling',
                  text: `"The improved version? You went out of your way for this, {brother/sister}. I'll make sure it counts."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'startled',
                  text: `"Oh! This is the improved version, isn't it? You went above and beyond, {forename}. I can't wait to study how this was made!"`,
                },
              ],
            },
          ],
        },
      ]
    : undefined,
  veryImprovedItem: veryImprovedItem,
  veryImprovedItems: veryImprovedItems,
  veryImprovedAcceptSteps: veryImprovedItem
    ? [
        {
          kind: 'approval',
          character: piLipName,
          amount: '3',
        },
        {
          kind: 'flag',
          flag: piLipAidFlag,
          value: `${piLipAidFlag} + ${aidBoost * 3}`,
          global: true,
        },
        ...(craftImprovement
          ? ([
              {
                kind: 'flag',
                flag: craftImprovementFlag,
                value: `${craftImprovementFlag} + ${craftImprovement * 3}`,
                global: true,
              },
            ] as EventStep[])
          : []),
        {
          kind: 'conditional',
          branches: [
            {
              condition: loversPath,
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'smiling',
                  text: `"Sublime quality." His hands are careful around it, the way they are with things he considers irreplaceable. He looks up at you. "Like you."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'smiling',
                  text: `"Sublime quality, {brother/sister}. This is a treasure. I am in your debt."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: piLipName,
                  pose: 'startled',
                  text: `"This is the sublime version? {forename}, this is beyond anything I could have hoped for. The craftsmanship here is extraordinary!"`,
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
              character: piLipName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"For me?" He smiles. "Actually, I\'ve been stuck on a project. Some <itm>{itemName}</itm> would solve the problem nicely."',
                      { itemName: item },
                    )
                  : tr(
                      '"For me?" He smiles. "Actually, I\'ve been stuck on a project. A <itm>{itemName}</itm> would solve the problem nicely."',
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
              character: piLipName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"A gift? I appreciate it, {brother/sister}. I have been looking for some <itm>{itemName}</itm> for a project. Can you help?"',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift? I appreciate it, {brother/sister}. I have been looking for a <itm>{itemName}</itm> for a project. Can you help?"',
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
              character: piLipName,
              pose: 'thoughtful',
              text:
                amount > 1
                  ? tr(
                      '"A gift? Well, I <i>have</i> been trying to get my hands on some <itm>{itemName}</itm> for a while, without much luck. You wouldn\'t be able to get me some, would you?"',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift? Well, I <i>have</i> been trying to get my hands on a <itm>{itemName}</itm> for a while, without much luck. You wouldn\'t be able to get me one, would you?"',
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
      character: piLipName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: piLipAidFlag,
      value: `${piLipAidFlag} + ${aidBoost}`,
      global: true,
    },
    ...(craftImprovement
      ? ([
          {
            kind: 'flag',
            flag: craftImprovementFlag,
            value: `${craftImprovementFlag} + ${craftImprovement}`,
            global: true,
          },
        ] as EventStep[])
      : []),
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'blushing',
              text: `"Perfect." He tucks it into his workbench carefully, then squeezes your hand. "Thank you, {forename}."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Exactly what I needed. You have my thanks, {brother/sister}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"This is exactly what I've been looking for! Thank you so much for this, {forename}, I will treasure it greatly."`,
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
              character: piLipName,
              pose: 'shrugging',
              text: `"No worries." He shrugs. "The company alone was worth it."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `"Another time, then. No rush, {brother/sister}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `"Ah, that's a shame. Maybe some other time?"`,
            },
          ],
        },
      ],
    },
  ],
});
