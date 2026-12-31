import { CharacterEncounter } from '../../../../types/character';
import { getItemCost } from '../../../../util/getItemCost';
import { flare } from '../../../items/flares/flares';
import { nineMountainSectName, spiritOreMineName } from '../../../locations/locationNames';
import { aeiMaName, aeiMaAidFlag } from '../aeiMaFlags';

export const createFlareRequestEncounter = (): CharacterEncounter => ({
  id: 'flare',
  locations: [nineMountainSectName, spiritOreMineName],
  condition: flare.name.replaceAll('(', '').replaceAll(')', '') + ' > 10',
  event: [
    {
      kind: 'text',
      text: `A familiar voice calls out to you, and you turn to find ${aeiMaName} walking towards you, smiling and giving you a wave.`,
    },
    {
      kind: 'speech',
      character: aeiMaName,
      text: `"{forename}, hey! You got a sec?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's up?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMaName,
      pose: 'weary',
      text: `"It's the damned Yinying mine, I keep running out of flares. You wouldn't happen to have any to sell me, would you?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here, I have loads"`,
          condition: {
            kind: 'item',
            item: { name: flare.name },
            amount: 75,
          },
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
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
              flag: aeiMaAidFlag,
              value: `${aeiMaAidFlag} + 2`,
              global: true,
            },
            {
              kind: 'approval',
              character: aeiMaName,
              amount: '2',
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Thank you so much, {forename}! The shadows of the mine aren't going to stand a chance against me now!"`,
            },
          ],
        },
        {
          text: `"Here's a lot"`,
          condition: {
            kind: 'item',
            item: { name: flare.name },
            amount: 30,
          },
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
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
              flag: aeiMaAidFlag,
              value: `${aeiMaAidFlag} + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: aeiMaName,
              amount: '1',
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Thank you so much, I owe you one!"`,
            },
          ],
        },
        {
          text: `"Here's a few"`,
          condition: {
            kind: 'item',
            item: { name: flare.name },
            amount: 10,
          },
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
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
              flag: aeiMaAidFlag,
              value: `${aeiMaAidFlag} + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: aeiMaName,
              amount: '1',
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Thank you so much, I owe you one!"`,
            },
          ],
        },
        {
          text: `"Sorry, I can't help you"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"Damn, you've run out too? I guess I'll go try my luck with Pi Lip instead..."`,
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
});
