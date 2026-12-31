import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getNumericReward } from '../../../../util/getNumericReward';
import { resonanceQuartz } from '../../../items/material/resonanceQuartz';
import { zongshiIngot } from '../../../items/material/zongshiIngot';
import { wastelandNodes } from '../../../locations/coreFormation/northernWastes';
import { dunlong } from '../../../monsters/coreFormation/dunLong';
import { shashe } from '../../../monsters/coreFormation/shashe';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa4EarlyEncounters } from './aeiMa4EarlyEncounters';

export const aeiMa4MiddleEncounters: CharacterEncounter[] = [
  ...aeiMa4EarlyEncounters,

  createCombatEvent(
    'dunlongAmbush',
    wastelandNodes.filter((e) => e.realmProgress === 'Middle').map((e) => e.name),
    [
      {
        kind: 'text',
        text: 'As you traverse a particularly barren stretch of the Northern Wastes, you notice Aei Ma in the distance, her red hair a stark contrast against the golden sands. She seems to be studying the ground intently.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}! Perfect timing. I've detected some strange vibrations beneath the sand. I think there might be a Dunlong nest nearby, and where there's a nest, there's usually treasure. Want to investigate with me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Alright, here's the plan. We'll use our qi to create vibrations and lure them out. Once they surface, we strike hard and fast. Ready?"`,
      },
      {
        kind: 'text',
        text: 'You both begin channelling qi into the ground. Suddenly, the sand erupts as massive serpentine forms break through the surface, their scales gleaming in the harsh sun.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Now! Don't let them drag you under!"`,
      },
    ],
    [dunlong, dunlong, alpha(dunlong)],
    [
      {
        kind: 'text',
        text: 'As the last Dunlong falls, Aei Ma lets out a triumphant laugh.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Excellent work, {forename}! Let's see what they were guarding."`,
      },
      {
        kind: 'text',
        text: 'After some digging, you uncover a cache of metals, each brimming with qi.',
      },
      {
        kind: 'addMultipleItem',
        items: [
          { item: { name: zongshiIngot.name }, amount: '6' },
          { item: { name: resonanceQuartz.name }, amount: '6' },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Not bad at all! Here's your share. These resources should help with our cultivation. Until next time, {forename}!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: "The Dunlong's speed and strength prove overwhelming. As one nearly drags you under the sand, Aei Ma unleashes a powerful burst of qi, creating a shockwave that drives the creatures back momentarily.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"This isn't working! We need to get to solid ground. Follow me, quickly!"`,
      },
      {
        kind: 'text',
        text: 'She leads you to a nearby rocky outcropping, her face grim.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"That was too close. We'll need to come up with a better strategy next time. Perhaps some way to immobilize them..."`,
      },
    ],
  ),

  createCombatEvent(
    'shasheVenomHunt',
    wastelandNodes.filter((e) => e.realmProgress === 'Middle').map((e) => e.name),
    [
      {
        kind: 'text',
        text: 'You come across Aei Ma crouched behind a sand dune, her eyes fixed on something in the distance. As you approach, she motions for you to stay low.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, I'm glad you're here. I've tracked a group of Shashe to their hunting grounds. Their venom is apparently a key ingredients in making some really fancy drinks, and I've got a buyer lined up for a nice payout. Fancy helping me collect some?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"These Shashe are incredibly dangerous. We need to be careful of their venom, even a small amount can be deadly. I'll distract them, and you flank them from behind. Ready?"`,
      },
      {
        kind: 'text',
        text: 'Aei Ma gestures and a blast of qi sends a fountain of sand high into the air. Suddenly, massive serpents slither out from hiding, their eyes searching for the source of the sound.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Now's our chance! Remember, we need them intact enough to extract the venom later!"`,
      },
    ],
    [shashe, shashe, alpha(shashe)],
    [
      {
        kind: 'text',
        text: 'As the last Shashe falls, Aei Ma quickly moves to extract their venom, her movements precise and practised.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Perfect! This should be enough for the buyer. Here, take my advance as payment for your help."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(5000, 'coreFormation', 'Middle'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Thanks for the help, {forename}. I'll see you around!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: "The Shashe's speed and venom prove too much to handle. As one's fangs graze your arm, Aei Ma tackles you out of the way, narrowly avoiding a lethal bite.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"This was a mistake. We need to retreat, now! I know a safe spot nearby."`,
      },
      {
        kind: 'text',
        text: 'She helps you to safety, her face concerned as she examines your wound.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"That was too close. We'll need better protection against their venom next time. I have some ideas... but for now, let's focus on getting you healed up."`,
      },
    ],
  ),
];
