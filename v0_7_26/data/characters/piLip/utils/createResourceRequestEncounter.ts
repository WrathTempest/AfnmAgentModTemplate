import { CharacterEncounter } from '../../../../types/character';
import { Item } from '../../../../types/item';
import { piLipAidFlag, piLipName } from '../piLipFlags';
import { itemFlag } from '../../../../util/flag';
import { getItemCost } from '../../../../util/getItemCost';
import { settlementNames } from '../../../locations/locationNames';
import { tr } from '../../../../util/translation';

export const createResourceRequestEncounter = (item: Item): CharacterEncounter => ({
  id: 'resource',
  condition: itemFlag(item.name) + ' > 3',
  event: [
    {
      kind: 'text',
      text: `A familiar voice calls out to you as you are walking. You turn to find ${piLipName} heading towards you, smiling and giving you a wave.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Hey there, {forename}. How are you doing?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Good thanks, and you?"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'weary',
              text: tr(
                '"Great as well, though I\'ve been running myself ragged trying to find some <itm>{itemName}</itm>, but everywhere I go they\'re out."',
                { itemName: item.name },
              ),
            },
          ],
        },
        {
          text: `"What's up?"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'worried',
              text: tr(
                'He frowns for a moment. "I\'ve been running myself ragged trying to find some <itm>{itemName}</itm>, but everywhere I go they\'re out."',
                { itemName: item.name },
              ),
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'offering',
      text: `"You wouldn't happen to have any on hand you could sell to me, would you? I'll pay market rate."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here, I have more than enough"`,
          recapMetric: 'piLipRequestsAccepted',
          condition: {
            kind: 'item',
            item: { name: item.name },
            amount: 30,
          },
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"You do? You're a lifesaver!"`,
            },
            {
              kind: 'removeItem',
              item: { name: item.name },
              amount: '30',
            },
            {
              kind: 'money',
              amount: '' + getItemCost(item) * 30,
            },
            {
              kind: 'flag',
              flag: piLipAidFlag,
              value: `${piLipAidFlag} + 3`,
              global: true,
            },
            {
              kind: 'approval',
              character: piLipName,
              amount: '3',
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Thank you so much, I owe you one!"`,
            },
          ],
        },
        {
          text: `"Here you go"`,
          recapMetric: 'piLipRequestsAccepted',
          condition: {
            kind: 'item',
            item: { name: item.name },
            amount: 3,
          },
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"You do? You're a lifesaver!"`,
            },
            {
              kind: 'removeItem',
              item: { name: item.name },
              amount: '3',
            },
            {
              kind: 'money',
              amount: '' + getItemCost(item) * 3,
            },
            {
              kind: 'flag',
              flag: piLipAidFlag,
              value: `${piLipAidFlag} + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: piLipName,
              amount: '1',
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Thank you so much, I owe you one!"`,
            },
          ],
        },
        {
          text: `"Sorry, I can't help you"`,
          recapMetric: 'piLipRequestsDeclined',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'weary',
              text: `"Curses, you're out too? Who's buying up all this stuff...?" He lets out a sigh, then shrugs. "Oh well, I'll keep searching. See you around!"`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
  cooldown: { min: 4, max: 8 },
  locations: settlementNames,
});
