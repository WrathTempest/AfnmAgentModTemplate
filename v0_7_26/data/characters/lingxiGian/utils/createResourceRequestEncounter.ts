import { CharacterEncounter } from '../../../../types/character';
import { Item } from '../../../../types/item';
import { lingxiGianAidFlag, lingxiGianName } from '../lingxiGianFlags';
import { itemFlag } from '../../../../util/flag';
import { getItemCost } from '../../../../util/getItemCost';
import { settlementNames } from '../../../locations/locationNames';
import { doNotDisturbOn } from './goAwayInteractionSteps';
import { tr } from '../../../../util/translation';

export const createResourceRequestEncounter = (item: Item): CharacterEncounter => ({
  id: 'resource',
  condition: itemFlag(item.name) + ' > 3 && lingxiDoNotDisturb == 0',
  event: [
    {
      kind: 'text',
      text: `A piercing voice cuts through the air, drawing your attention to the approach of the beautiful visage of ${lingxiGianName}. She stops beside you, one hand running through the long length of her hair, her gaze cool as she focuses on you.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: tr('"{forename}. I require some <itm>{itemName}</itm>. Sell some to me."', {
        itemName: item.name,
      }),
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here, I have more than enough"`,
          condition: {
            kind: 'item',
            item: { name: item.name },
            amount: 30,
          },
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"Good, you have proved yourself useful. I will take these."`,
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
              flag: lingxiGianAidFlag,
              value: `${lingxiGianAidFlag} + 3`,
              global: true,
            },
            {
              kind: 'approval',
              character: lingxiGianName,
              amount: '3',
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'offering',
              text: `Transferring the items into her spatial ring, she waves a hand, calling her flying sword to stop beside her. "Till we meet again." She says, and soars away.`,
            },
          ],
        },
        {
          text: `"Here you go"`,
          condition: {
            kind: 'item',
            item: { name: item.name },
            amount: 3,
          },
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"Good, you have proved yourself useful. I will take these."`,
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
              flag: lingxiGianAidFlag,
              value: `${lingxiGianAidFlag} + 1`,
              global: true,
            },
            {
              kind: 'approval',
              character: lingxiGianName,
              amount: '1',
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'offering',
              text: `Transferring the items into her spatial ring, she waves a hand, calling her flying sword to stop beside her. "Till we meet again." She says, and soars away.`,
            },
          ],
        },
        doNotDisturbOn(),
        {
          text: `"Sorry, I can't help you"`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Then you are of no use to me. Goodbye, {forename}."`,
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
