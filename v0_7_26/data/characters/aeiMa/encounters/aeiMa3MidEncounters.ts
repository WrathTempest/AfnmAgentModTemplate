import { CharacterEncounter } from '../../../../types/character';
import { alphaPlus } from '../../../../util/alphaBuff';
import { getNumericReward } from '../../../../util/getNumericReward';
import { mysticalEcho } from '../../../items/material/mysticalEcho';
import { jingdiRiseName, valleyOfHungrySoulsName } from '../../../locations/locationNames';
import { degui } from '../../../monsters/qiCondensation/degui';
import { geziKite } from '../../../monsters/qiCondensation/geziKite';
import { yingKite } from '../../../monsters/qiCondensation/yingKite';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa3EarlyEncounters } from './aeiMa3EarlyEncounters';

export const aeiMa3MidEncounters: CharacterEncounter[] = [
  ...aeiMa3EarlyEncounters,

  // Jingdi Rise
  createCombatEvent(
    'geziKiteAlpha+',
    jingdiRiseName,
    [
      {
        kind: 'text',
        text: 'You are gliding towards the towering rock of the Jingdi Rise, when you are brought to a halt by a sudden sound. Turning your mount, you find a familiar head of red hair approaching you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, fancy finding you here. Small world, isn't it! But you're here at the perfect time, I need a hand. I'm on the trail of a Kite. A really, really large one. You up for a challenge?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you over the plains and around an outcropping of rock, before finally pausing and gesturing ahead. You peer in the direction she points, and freeze.',
      },
      {
        kind: 'text',
        text: "One of the largest Gezi Kite you've ever seen sits in a vast nest, tearing at a bloody hunk of meat. It must be close to the threshold of breaking through.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Told you it was a real monster. But, with us together, I think we can take it. I'll soften it up, you finish it. Deal?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Deal"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Let's do it!"`,
      },
    ],
    [
      {
        ...alphaPlus(geziKite),
        spawnCondition: { ...alphaPlus(geziKite).spawnCondition!, hpMult: 0.5 },
      },
    ],
    [
      {
        kind: 'text',
        text: 'When it finally falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"That's how its done! Thank you, {forename}. Here, you've earned this portion of the rewards."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(1500, 'qiCondensation', 'Middle'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"Now, I need to figure out how to get this lump back to the requester. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: "You fall beneath the great beast's assault, only barely being saved by Aei Ma fending it off and dragging you to safety.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
  createCombatEvent(
    'yingKiteAlpha+',
    jingdiRiseName,
    [
      {
        kind: 'text',
        text: 'You are gliding towards the towering rock of the Jingdi Rise, when you are brought to a halt by a sudden sound. Turning, you find a familiar head of red hair approaching you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, fancy finding you here. Small world, isn't it! But you're here at the perfect time, I need a hand. I'm on the trail of a Kite. A really, really large one. You up for a challenge?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you over the plains and around an outcropping of rock, before finally pausing and gesturing ahead. You peer in the direction she points, and freeze.',
      },
      {
        kind: 'text',
        text: "One of the largest Ying Kite you've ever seen sits in a vast nest, tearing at a bloody hunk of meat. It must be close to the threshold of breaking through.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Told you it was a real monster. But, with us together, I think we can take it. I'll soften it up, you finish it. Deal?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Deal"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Let's do it!"`,
      },
    ],
    [
      {
        ...alphaPlus(yingKite),
        spawnCondition: { ...alphaPlus(yingKite).spawnCondition!, hpMult: 0.5 },
      },
    ],
    [
      {
        kind: 'text',
        text: 'When it finally falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"That's how its done! Thank you, {forename}. Here, you've earned this portion of the rewards."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(1500, 'qiCondensation', 'Middle'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"Now, I need to figure out how to get this lump back to the requester. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: "You fall beneath the great beast's assault, only barely being saved by Aei Ma fending it off and dragging you to safety.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),

  // Valley of Hungry Souls
  createCombatEvent(
    'deguiSwarm',
    valleyOfHungrySoulsName,
    [
      {
        kind: 'text',
        text: 'You are gliding through the swirling mists of the valley when a familiar voice shouts out from behind you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Degui swarm, right side!" Aei Ma shouts, before skidding to a stop beside you. "Want to face them with me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Here they come."`,
      },
    ],
    [degui, degui, degui, degui],
    [
      {
        kind: 'text',
        text: 'Beneath your combined assault the swarm is quickly wiped out.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha ha, we did it! {forename}, you are damned tough, I'm impressed. You can have the echoes, I'm sick of crafting the damned things into keys. See you around."`,
      },
      {
        kind: 'addItem',
        item: { name: mysticalEcho.name },
        amount: '3',
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall before the swarm, only barely saved by Aei Ma pulling you to safety. With a hail of searing light, she sends the stragglers dispersing back into the mists.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
];
