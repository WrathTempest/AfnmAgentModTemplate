import { EventStep } from '../../types/event';
import { curator } from '../characters/curator';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { allFruitV } from '../items/fruit/fruits';
import { strongholdCultivationTier } from '../quests/demonicStrongholdFlags';

export const pillarCreationOuter: EventStep[] = [
  {
    kind: 'text',
    text: 'As you approach the Resource Distribution pagoda, the crowd of disciples parts before you like water before the bow of a ship. Hushed whispers follow in your wake, and many bow their heads in deference as you pass. It seems your realm commands immense respect within the sect.',
  },
  {
    kind: 'text',
    text: 'When you reach the counter, the curator immediately stands and offers a deep bow, a gesture rarely seen from vault custodians to anyone below the sect elders.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Honoured {forename}! Welcome back." The curator opens his ledger to your name. "The ravine branch has funded a shard allocation for you this year, alongside your usual supplies."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'bowing',
            text: `"Honoured {forename}! What a privilege to serve you today." The curator's voice carries a mixture of genuine respect and a touch of nervousness. "We've prepared what we could for your cultivation needs, though I must apologize that our reserves for practitioners of your calibre are... limited."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Your repairs to the cultivation grounds have given us a steady income to buy Pillar Creation shards." He places an ornate jade box before you. "I'll show you the selection once we've settled your elixirs and fruit."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"The sect has few who reach such heights, and fewer still resources that would be meaningful to one who walks the path of Pillar Creation." He carefully places an ornate jade box before you, handling it with reverence.`,
          },
        ],
      },
    ],
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.coreFormation.name },
    amount: '6',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: `"These are your Core Formation elixirs and Spirit Fruits. Now, let me fetch the shard case."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: `"I've included our finest Core Formation elixirs. While they may offer diminishing returns for one at your level, they're the best we can provide from our standard stores." The curator hesitates before leaning closer. "Though, I can offer you rare Spirit Fruits. They are precious indeed, and we have barely a handful of them."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'addItem',
    item: { name: allFruitV.name },
    amount: '1',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'bowing',
    text: `"It is truly an honour to serve one who has advanced so far." He bows once more. "May your cultivation continue to flourish, honoured {forename}."`,
  },
];

export const pillarCreationInner: EventStep[] = [
  {
    kind: 'text',
    text: 'As you approach the Resource Distribution pagoda, the crowd of disciples parts before you like water before the bow of a ship. Hushed whispers follow in your wake, and many bow their heads in deference as you pass. It seems your realm commands immense respect within the sect.',
  },
  {
    kind: 'text',
    text: 'When you reach the counter, the curator immediately stands and offers a deep bow, a gesture rarely seen from vault custodians to anyone below the sect elders.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Honoured {forename}! Welcome back." The curator opens his ledger to your name. "The ravine branch has funded a shard allocation for you this year, alongside your usual supplies."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'bowing',
            text: `"Honoured {forename}! What a privilege to serve you today." The curator's voice carries a mixture of genuine respect and a touch of nervousness. "We've prepared what we could for your cultivation needs, though I must apologize that our reserves for practitioners of your calibre are... limited."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Your repairs to the cultivation grounds have given us a steady income to buy Pillar Creation shards." He places an ornate jade box before you. "I'll show you the selection once we've settled your elixirs and fruit."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"The sect has few who reach such heights, and fewer still resources that would be meaningful to one who walks the path of Pillar Creation." He carefully places an ornate jade box before you, handling it with reverence.`,
          },
        ],
      },
    ],
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.coreFormation.name },
    amount: '12',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: `"These are your Core Formation elixirs and Spirit Fruits. Now, let me fetch the shard case."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: `"I've included our finest Core Formation elixirs. While they may offer diminishing returns for one at your level, they're the best we can provide from our standard stores." The curator hesitates before leaning closer. "Though, I can offer you rare Spirit Fruits. They are precious indeed, and we have barely a handful of them."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'addItem',
    item: { name: allFruitV.name },
    amount: '2',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'bowing',
    text: `"It is truly an honour to serve one who has advanced so far." He bows once more. "May your cultivation continue to flourish, honoured {forename}."`,
  },
];

export const pillarCreationCore: EventStep[] = [
  {
    kind: 'text',
    text: 'As you approach the Resource Distribution pagoda, the crowd of disciples parts before you like water before the bow of a ship. Hushed whispers follow in your wake, and many bow their heads in deference as you pass. It seems your realm commands immense respect within the sect.',
  },
  {
    kind: 'text',
    text: 'When you reach the counter, the curator immediately stands and offers a deep bow, a gesture rarely seen from vault custodians to anyone below the sect elders.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Honoured {forename}! Welcome back." The curator opens his ledger to your name. "The ravine branch has funded a shard allocation for you this year, alongside your usual supplies."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'bowing',
            text: `"Honoured {forename}! What a privilege to serve you today." The curator's voice carries a mixture of genuine respect and a touch of nervousness. "We've prepared what we could for your cultivation needs, though I must apologize that our reserves for practitioners of your calibre are... limited."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Your repairs to the cultivation grounds have given us a steady income to buy Pillar Creation shards." He places an ornate jade box before you. "I'll show you the selection once we've settled your elixirs and fruit."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"The sect has few who reach such heights, and fewer still resources that would be meaningful to one who walks the path of Pillar Creation." He carefully places an ornate jade box before you, handling it with reverence.`,
          },
        ],
      },
    ],
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.coreFormation.name },
    amount: '24',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: `"These are your Core Formation elixirs and Spirit Fruits. Now, let me fetch the shard case."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: `"I've included our finest Core Formation elixirs. While they may offer diminishing returns for one at your level, they're the best we can provide from our standard stores." The curator hesitates before leaning closer. "Though, I can offer you rare Spirit Fruits. They are precious indeed, and we have barely a handful of them."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'addItem',
    item: { name: allFruitV.name },
    amount: '4',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'bowing',
    text: `"It is truly an honour to serve one who has advanced so far." He bows once more. "May your cultivation continue to flourish, honoured {forename}."`,
  },
];
