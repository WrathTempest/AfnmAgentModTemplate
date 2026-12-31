import { techniqueElements, elementToName } from '../../types/element';
import { EventStep } from '../../types/event';
import { curator } from '../characters/curator';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { fruitIMap } from '../items/fruit/fruits';
import { shardsIMap } from '../items/technique/shard';

export const mundaneOuter: EventStep[] = [
  {
    kind: 'text',
    text: 'The sect is a bustling hive of activity as the Resource Distribution is underway. Great crowds of disciples press into the pagodas staffed by the vault curators, pushing and shoving to be the front of the line. It is that press of greed and desire that you enter, the thought of the resources you will get filling your mind with excitement.',
  },
  {
    kind: 'text',
    text: 'Slowly, you inch your way closer and closer to the counter, before finally there is no one in front of you bar the curator themselves.',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'weary',
    text: `"Name?" The curator says, his voice weary. When you give it, he scans down the list and stops, his brush hovering above the paper. "Outer disciple, in the..." He looks at you properly for the first time. "Mundane realm?" His voice has lost its weariness. "Break through to Body Forging before the next distribution. That should be your only priority." Grunting to himself, he gestures and a bag flies off the shelf behind him to settle into your arms.`,
  },
  {
    kind: 'addItem',
    item: { name: shardsIMap.blossom.name },
    amount: '5',
  },
  {
    kind: 'addItem',
    item: { name: shardsIMap.fist.name },
    amount: '5',
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.bodyForging.name },
    amount: '1',
  },
  {
    kind: 'speech',
    character: curator.name,
    text: `"And what kind of Spirit Fruit did you want?"`,
  },
  {
    kind: 'choice',
    choices: techniqueElements
      .filter((e) => e !== 'none')
      .map((e) => ({
        text: elementToName[e],
        children: [
          {
            kind: 'addItem',
            item: { name: fruitIMap[e].name },
            amount: '1',
          },
        ],
      })),
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'offering',
    text: `"There you go. Break through to Body Forging before the next distribution. Now, off with you."`,
  },
];

export const mundaneInner: EventStep[] = [
  {
    kind: 'text',
    text: 'The sect is a bustling hive of activity as the Resource Distribution is underway. Great crowds of disciples press into the pagodas staffed by the vault curators, pushing and shoving to be the front of the line. It is that press of greed and desire that you enter, the thought of the resources you will get filling your mind with excitement.',
  },
  {
    kind: 'text',
    text: 'Slowly, you inch your way closer and closer to the counter, before finally there is no one in front of you bar the curator themselves.',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'startled',
    text: `"Name?" The curator says, his voice weary. When you give it, he scans down the list and stops, his brush hovering above the paper. "Inner disciple, in the..." He looks at you properly for the first time. "Mundane realm?" His voice has lost its weariness. "Break through to Body Forging before the next distribution. That should be your only priority." Grunting to himself, he gestures and a bag flies off the shelf behind him to settle into your arms.`,
  },
  {
    kind: 'addItem',
    item: { name: shardsIMap.blossom.name },
    amount: '10',
  },
  {
    kind: 'addItem',
    item: { name: shardsIMap.fist.name },
    amount: '10',
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.bodyForging.name },
    amount: '2',
  },
  {
    kind: 'speech',
    character: curator.name,
    text: `"And what kind of Spirit Fruit did you want?"`,
  },
  {
    kind: 'choice',
    choices: techniqueElements
      .filter((e) => e !== 'none')
      .map((e) => ({
        text: elementToName[e],
        children: [
          {
            kind: 'addItem',
            item: { name: fruitIMap[e].name },
            amount: '2',
          },
        ],
      })),
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'offering',
    text: `"There you go. Break through to Body Forging before the next distribution. Now, off with you."`,
  },
];

export const mundaneCore: EventStep[] = [
  {
    kind: 'text',
    text: 'The sect is a bustling hive of activity as the Resource Distribution is underway. Great crowds of disciples press into the pagodas staffed by the vault curators, pushing and shoving to be the front of the line. It is that press of greed and desire that you enter, the thought of the resources you will get filling your mind with excitement.',
  },
  {
    kind: 'text',
    text: 'Slowly, you inch your way closer and closer to the counter, before finally there is no one in front of you bar the curator themselves.',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'bowing',
    text: `The curator sets his brush aside and bows to you. "Core Disciple {forename}, welcome. Your allocation is ready. Please accept it."`,
  },
  {
    kind: 'addItem',
    item: { name: shardsIMap.blossom.name },
    amount: '20',
  },
  {
    kind: 'addItem',
    item: { name: shardsIMap.fist.name },
    amount: '20',
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.bodyForging.name },
    amount: '4',
  },
  {
    kind: 'speech',
    character: curator.name,
    text: `"Which Spirit Fruit would you prefer?"`,
  },
  {
    kind: 'choice',
    choices: techniqueElements
      .filter((e) => e !== 'none')
      .map((e) => ({
        text: elementToName[e],
        children: [
          {
            kind: 'addItem',
            item: { name: fruitIMap[e].name },
            amount: '4',
          },
        ],
      })),
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'smiling',
    text: `"May these resources serve your cultivation well, {forename}."`,
  },
];
