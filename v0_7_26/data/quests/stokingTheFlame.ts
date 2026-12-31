import { Quest } from '../../types/quest';
import {
  trueBifangFlameConsuming,
  trueBifangFlameFitful,
  trueBifangFlameRaging,
  trueBifangFlameSteady,
} from '../items/flames/trueBifangFlame';
import { thickFur } from '../items/material/fur';
import { spiritCoreMap } from '../items/material/spiritCore';
import { spiritFlameGrass } from '../items/material/spiritFlameGrass';
import { burningCoreName } from '../locations/locationNames';

export const stokingTheFlame: Quest = {
  name: 'Stoking the Flame',
  description:
    'The flame you recovered from the core of the Bifang Crane is powerful, but it is not yet at its full potential. You must find a way to stoke it.',
  category: 'side',
  steps: [
    {
      kind: 'collect',
      item: spiritFlameGrass.name,
      amount: 50,
      hint: 'Collect 50 Spirit Flame Grass ({held} held).',
    },
    {
      kind: 'event',
      hint: 'Feed the Spirit Flame Grass to the True Bifang Flame whilst in the Burning Core.',
      event: {
        location: burningCoreName,
        steps: [
          {
            kind: 'text',
            text: 'You return to the ever-burning core of the Bifang Crane, the True Bifang Flame in your hands. It flickers and dances, something within it yearning for the qi-rich materials in your hand. Bit by bit, you feed them in, and with each piece the flame surges to greater heights.',
          },
          {
            kind: 'removeItem',
            item: {
              name: spiritFlameGrass.name,
            },
            amount: '50',
          },
          {
            kind: 'text',
            text: 'Then, finally, the flame rages with a newfound power. However, you know it is not complete. It yearns for more, and if you can provide you know it will become an even greater tool for your crafting.',
          },
          {
            kind: 'replaceItem',
            source: {
              name: trueBifangFlameFitful.name,
            },
            target: {
              name: trueBifangFlameSteady.name,
            },
          },
        ],
      },
    },
    {
      kind: 'collect',
      item: thickFur.name,
      amount: 25,
      hint: 'Collect 25 Thick Fur ({held} held).',
    },
    {
      kind: 'event',
      hint: 'Feed the Thick Fur to the True Bifang Flame whilst in the Burning Core.',
      event: {
        location: burningCoreName,
        steps: [
          {
            kind: 'text',
            text: 'You return to the ever-burning core of the Bifang Crane, the True Bifang Flame in your hands. It flickers and dances, something within it yearning for the qi-rich materials in your hand. Bit by bit, you feed them in, and with each piece the flame surges to greater heights.',
          },
          {
            kind: 'removeItem',
            item: {
              name: thickFur.name,
            },
            amount: '25',
          },
          {
            kind: 'text',
            text: 'Then, finally, the flame rages with a newfound power. However, you know it is not complete. It yearns for more, and if you can provide you know it will become an even greater tool for your crafting.',
          },
          {
            kind: 'replaceItem',
            source: {
              name: trueBifangFlameSteady.name,
            },
            target: {
              name: trueBifangFlameRaging.name,
            },
          },
        ],
      },
    },
    {
      kind: 'collect',
      item: spiritCoreMap.coreFormation.name,
      amount: 5,
      hint: `Collect 5 ${spiritCoreMap.coreFormation.name} ({held} held).`,
    },
    {
      kind: 'event',
      hint: 'Feed the Spirit Core to the True Bifang Flame whilst in the Burning Core.',
      event: {
        location: burningCoreName,
        steps: [
          {
            kind: 'text',
            text: 'You return to the ever-burning core of the Bifang Crane, the True Bifang Flame in your hands. It flickers and dances, something within it yearning for the qi-rich materials in your hand. Bit by bit, you feed them in, and with each piece the flame surges to greater heights.',
          },
          {
            kind: 'removeItem',
            item: {
              name: spiritCoreMap.coreFormation.name,
            },
            amount: '5',
          },
          {
            kind: 'text',
            text: 'Then, finally, the flame rages with a newfound power. It flickers to your command, perfectly under control, a tool to drive your crafts to their pinnacle.',
          },
          {
            kind: 'replaceItem',
            source: {
              name: trueBifangFlameRaging.name,
            },
            target: {
              name: trueBifangFlameConsuming.name,
            },
          },
        ],
      },
    },
  ],
  rewards: [],
};
