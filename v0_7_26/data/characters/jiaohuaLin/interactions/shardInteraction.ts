import { AppShortcut } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types';
import { itemFlag } from '../../../../util/flag';
import {
  inheritanceChunk,
  inheritanceFragment,
  inheritanceShard,
} from '../../../items/treasure/inheritanceShard';
import { inheritancePieceTotal, jiaohuaLinName, selectionKeysToldAbout } from '../jiaohuaLinFlags';
import { getItemCost } from '../../../../util/getItemCost';

export const shardInteraction: CustomCharacterInteractionBlock = {
  name: 'Deliver Inheritance Pieces',
  condition: '1',
  tooltip: 'Deliver Inheritance pieces to Jiaohua Lin so she can study them.',
  icon: AppShortcut,
  interaction: {
    condition: '1',
    disableCondition: `${itemFlag(inheritanceShard.name)} == 0 && ${itemFlag(inheritanceFragment.name)} == 0 && ${itemFlag(inheritanceChunk.name)} == 0`,
    disableTooltip: 'Requires at least 1 Inheritance Shard, Fragment, or Chunk',
    event: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Have you brought me some recovered pieces of inheritance?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I have some right here"`,
            condition: {
              kind: 'item',
              item: { name: inheritanceShard.name },
              amount: 1,
            },
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"You do! Brilliant!"`,
              },
              {
                kind: 'flag',
                flag: 'num',
                value: inheritanceShard.name,
                global: false,
              },
              {
                kind: 'flag',
                flag: inheritancePieceTotal,
                value: `${inheritancePieceTotal} + num`,
                global: true,
              },
              {
                kind: 'removeItem',
                item: { name: inheritanceShard.name },
                amount: inheritanceShard.name,
              },
              {
                kind: 'approval',
                amount: 'num',
                character: jiaohuaLinName,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'offering',
                text: `"Here, it's not much but I think you've earned some reward for your efforts."`,
              },
              {
                kind: 'money',
                amount: `${Math.floor(getItemCost(inheritanceShard) * 0.8)} * num`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"Thank you, {forename}. You do not know how much this means to me."`,
              },
            ],
          },
          {
            text: `"I have some right here"`,
            condition: {
              kind: 'item',
              item: { name: inheritanceFragment.name },
              amount: 1,
            },
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"You do! Brilliant!"`,
              },
              {
                kind: 'flag',
                flag: 'num',
                value: inheritanceFragment.name,
                global: false,
              },
              {
                kind: 'flag',
                flag: inheritancePieceTotal,
                value: `${inheritancePieceTotal} + num`,
                global: true,
              },
              {
                kind: 'removeItem',
                item: { name: inheritanceFragment.name },
                amount: inheritanceFragment.name,
              },
              {
                kind: 'approval',
                amount: 'num',
                character: jiaohuaLinName,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'offering',
                text: `"Here, it's not much but I think you've earned some reward for your efforts."`,
              },
              {
                kind: 'money',
                amount: `${Math.floor(getItemCost(inheritanceFragment) * 0.9)} * num`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"Thank you, {forename}. You do not know how much this means to me."`,
              },
            ],
          },
          {
            text: `"I have some right here"`,
            condition: {
              kind: 'item',
              item: { name: inheritanceChunk.name },
              amount: 1,
            },
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"You do! Brilliant!"`,
              },
              {
                kind: 'flag',
                flag: 'num',
                value: inheritanceChunk.name,
                global: false,
              },
              {
                kind: 'flag',
                flag: inheritancePieceTotal,
                value: `${inheritancePieceTotal} + num`,
                global: true,
              },
              {
                kind: 'removeItem',
                item: { name: inheritanceChunk.name },
                amount: inheritanceChunk.name,
              },
              {
                kind: 'approval',
                amount: 'num',
                character: jiaohuaLinName,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'offering',
                text: `"Here, it's not much but I think you've earned some reward for your efforts."`,
              },
              {
                kind: 'money',
                amount: `${Math.floor(getItemCost(inheritanceChunk) * 0.9)} * num`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"Thank you, {forename}. You do not know how much this means to me."`,
              },
            ],
          },
          {
            text: `"Not yet"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                text: `"Well, good luck with those keys then. If you've run out, then I can produce more every couple of months, so don't worry too much."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${inheritancePieceTotal} >= 10 && ${selectionKeysToldAbout} != 1`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"Actually, before you go. You've brought quite the collection of pieces to me at this point, and I think that deserves a better reward! My family, as the owners and descendants of Lu Bu and the tomb, has records spanning back to its inception."`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `"I have keys that are rather convenient if you're looking for something in particular. Fair warning, though: the qi density and threat level of these keys are higher than any I've given before. Because of this, they are strictly controlled by my family."`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smug',
                text: `"But your efforts have been such a boon that I've earned quite the praise from my elders. So, going forward, the more pieces you deliver, the more often I can get you a key!"`,
              },
              {
                kind: 'flag',
                flag: selectionKeysToldAbout,
                value: `1`,
                global: true,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"Thank you for your efforts {forename}. Come see me if you want one of these keys."`,
              },
            ],
          },
        ],
      },
    ],
  },
};
