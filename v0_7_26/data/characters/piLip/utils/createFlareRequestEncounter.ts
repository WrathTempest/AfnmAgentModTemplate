import { CharacterEncounter } from '../../../../types/character';
import { piLipAidFlag, piLipName } from '../piLipFlags';
import { flare } from '../../../items/flares/flares';
import { getItemCost } from '../../../../util/getItemCost';
import {
  nineMountainSectName,
  spiritOreMineName,
  herbGardenName,
} from '../../../locations/locationNames';
import { itemFlag } from '../../../../util/flag';

export const createFlareRequestEncounter = (): CharacterEncounter => ({
  id: 'flare',
  condition: itemFlag(flare.name) + ' > 10',
  event: [
    {
      kind: 'text',
      text: `A familiar voice calls out to you as you are walking. You turn to find ${piLipName} heading towards you, smiling and giving you a wave.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      text: `"{forename}, just the person I'm looking for! You've been delving the mine, haven't you? I've been trying to, but I keep running short on flares. Could you sell me some? I'll pay market rate."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here, I have loads"`,
          recapMetric: 'piLipRequestsAccepted',
          condition: {
            kind: 'item',
            item: { name: flare.name },
            amount: 75,
          },
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'startled',
              text: `"This much! You're more than generous!"`,
            },
            {
              kind: 'removeItem',
              item: { name: flare.name },
              amount: '75',
            },
            {
              kind: 'money',
              amount: '' + getItemCost(flare) * 75,
            },
            {
              kind: 'flag',
              flag: piLipAidFlag,
              value: `${piLipAidFlag} + 2`,
              global: true,
            },
            {
              kind: 'approval',
              character: piLipName,
              amount: '2',
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Thank you so much, {forename}! With this quantity I can get right back to acquiring the materials I need. I owe you one!"`,
            },
          ],
        },
        {
          text: `"Here's a lot"`,
          recapMetric: 'piLipRequestsAccepted',
          condition: {
            kind: 'item',
            item: { name: flare.name },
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
              item: { name: flare.name },
              amount: '30',
            },
            {
              kind: 'money',
              amount: '' + getItemCost(flare) * 30,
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
          text: `"Here's a few"`,
          recapMetric: 'piLipRequestsAccepted',
          condition: {
            kind: 'item',
            item: { name: flare.name },
            amount: 10,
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
              item: { name: flare.name },
              amount: '10',
            },
            {
              kind: 'money',
              amount: '' + getItemCost(flare) * 10,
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
              text: `"Curses, you've run out too? I guess I'll need to work harder to plant the crops I need to craft them myself..."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
  cooldown: { min: 1, max: 3 },
  locations: [nineMountainSectName, spiritOreMineName, herbGardenName],
});
