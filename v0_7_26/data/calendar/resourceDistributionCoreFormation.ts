import { techniqueElements, elementToName } from '../../types/element';
import { EventStep } from '../../types/event';
import { curator } from '../characters/curator';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { fruitIVMap } from '../items/fruit/fruits';
import { shardsIVMap } from '../items/technique/shard';

export const coreFormationOuter: EventStep[] = [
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
    pose: 'smiling',
    text: `The curator looks up at you, and his weary frown turns to a smile. "{forename}, good to see you back. Core Formation realm I see. You are a true asset to the sect." Grunting to himself, he gestures and a bag flies off the shelf behind him to settle into your arms.`,
  },
  {
    kind: 'addItem',
    item: { name: shardsIVMap.blossom.name },
    amount: '5',
  },
  {
    kind: 'addItem',
    item: { name: shardsIVMap.fist.name },
    amount: '5',
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.coreFormation.name },
    amount: '2',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'smiling',
    text: `"I added an extra elixir in there for you. Don't tell the others." The curator says, leaning forward and giving you a conspiratorial grin.`,
  },
  {
    kind: 'speech',
    character: curator.name,
    text: `"Now, what kind of Spirit Fruit did you want?"`,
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
            item: { name: fruitIVMap[e].name },
            amount: '1',
          },
        ],
      })),
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'offering',
    text: `"There you go. Keep working hard for the sect, {forename}. We need more like you."`,
  },
];

export const coreFormationInner: EventStep[] = [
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
    pose: 'smiling',
    text: `The curator looks up at you, and his weary frown turns to a smile. "{forename}, good to see you back. Core Formation realm I see. You are a true asset to the sect." Grunting to himself, he gestures and a bag flies off the shelf behind him to settle into your arms.`,
  },
  {
    kind: 'addItem',
    item: { name: shardsIVMap.blossom.name },
    amount: '10',
  },
  {
    kind: 'addItem',
    item: { name: shardsIVMap.fist.name },
    amount: '10',
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.coreFormation.name },
    amount: '4',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'smiling',
    text: `"I added extra elixirs in there for you. Don't tell the others." The curator says, leaning forward and giving you a conspiratorial grin.`,
  },
  {
    kind: 'speech',
    character: curator.name,
    text: `"Now, what kind of Spirit Fruit did you want?"`,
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
            item: { name: fruitIVMap[e].name },
            amount: '2',
          },
        ],
      })),
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'offering',
    text: `"There you go. Keep working hard for the sect, {forename}. We need more like you."`,
  },
];

export const coreFormationCore: EventStep[] = [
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
    pose: 'smiling',
    text: `The curator looks up at you, and his weary frown turns to a smile. "{forename}, good to see you back. Core Formation realm I see. You are a true asset to the sect." Grunting to himself, he gestures and a bag flies off the shelf behind him to settle into your arms.`,
  },
  {
    kind: 'addItem',
    item: { name: shardsIVMap.blossom.name },
    amount: '20',
  },
  {
    kind: 'addItem',
    item: { name: shardsIVMap.fist.name },
    amount: '20',
  },
  {
    kind: 'addItem',
    item: { name: condensedQiElixirMap.coreFormation.name },
    amount: '8',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'smiling',
    text: `"I added extra elixirs in there for you. Don't tell the others." The curator says, leaning forward and giving you a conspiratorial grin.`,
  },
  {
    kind: 'speech',
    character: curator.name,
    text: `"Now, what kind of Spirit Fruit did you want?"`,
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
            item: { name: fruitIVMap[e].name },
            amount: '4',
          },
        ],
      })),
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'offering',
    text: `"There you go. Keep working hard for the sect, {forename}. We need more like you."`,
  },
];
