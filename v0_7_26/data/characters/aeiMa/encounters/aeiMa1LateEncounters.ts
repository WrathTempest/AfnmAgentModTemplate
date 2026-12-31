import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getRealmQi } from '../../../../util/getMaxQi';
import { flaringYangBud } from '../../../items/material/flaringYangBud';
import { lesserShuiBlossom } from '../../../items/material/shuiBlossom';
import { lesserSpiritGrass } from '../../../items/material/spiritGrass';
import { lesserYuheHerb } from '../../../items/material/yuheHerb';
import { spiritWellName } from '../../../locations/locationNames';
import { jurenzai } from '../../../monsters/bodyForging/jurenzai';
import { shizheCollosus } from '../../../monsters/bodyForging/shizheCollosus';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa1MidEncounters } from './aeiMa1MidEncounters';

export const aeiMa1LateEncounters: CharacterEncounter[] = [
  ...aeiMa1MidEncounters,

  // spirit Well
  createCombatEvent(
    'collosusQiPool',
    spiritWellName,
    [
      {
        kind: 'text',
        text: 'The glowing waters of the spirit well swirl around your feet, when you are brought to a halt by a sudden sound. Turning, you find a familiar head of red hair approaching you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, fancy finding you here. Small world, isn't it! But you are here at the perfect time, I need a hand. I found one of the strongest qi springs I've ever seen, and I want it. The only problem is the giant ${shizheCollosus.name} sitting on top of it. You up for a challenge?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you through the trees, before finally pausing and gesturing ahead. You peer through a gap in the undergrowth, and freeze.',
      },
      {
        kind: 'text',
        text: "One of the largest beasts you've ever seen sits atop a great shining pool of qi-infused water, soaking in its energies. It must be close to the threshold of breaking through.",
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
        ...alpha(shizheCollosus),
        spawnCondition: { ...alpha(shizheCollosus).spawnCondition!, hpMult: 0.5 },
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
        text: `"That's how its done! And the prize is ours. Go on {forename}, get absorbing."`,
      },
      {
        kind: 'qi',
        amount: '' + Math.floor(getRealmQi('bodyForging', 'Late') * 0.75),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Oooh, that's a rush." Aei Ma says, shuddering. "Right, I'm going to go put this to use mastering my techniques. See you around."`,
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
    'jurenzaiHerbField',
    spiritWellName,
    [
      {
        kind: 'text',
        text: 'The glowing waters of the spirit well swirl around your feet, when you are brought to a halt by a sudden sound. Turning, you find a familiar head of red hair approaching you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, fancy finding you here. Small world, isn't it! But you are here at the perfect time, I need a hand. I stumbled across an amazing, untouched field of spirit herbs. The only problem is the massive ${jurenzai.name} using it as its home. You up for a challenge?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you through the trees, before finally pausing and gesturing ahead. You peer through a gap in the undergrowth, and freeze.',
      },
      {
        kind: 'text',
        text: `A miniature meadow greets you. Flowers and plants of all kinds grow in a great circle, nourished by the qi surging in the air all around them. The sight is spoiled only by the buzzing swarm of insects spewed out by the bloated ${jurenzai.name} sitting at its center.`,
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
        ...alpha(jurenzai),
        spawnCondition: { ...alpha(jurenzai).spawnCondition!, hpMult: 0.5 },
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
        text: `"That's how its done! And the prize is ours. Go on {forename}, get harvesting."`,
      },
      {
        kind: 'addItem',
        item: { name: lesserSpiritGrass.name },
        amount: '20',
      },
      {
        kind: 'addItem',
        item: { name: lesserShuiBlossom.name },
        amount: '5',
      },
      {
        kind: 'addItem',
        item: { name: lesserYuheHerb.name },
        amount: '5',
      },
      {
        kind: 'addItem',
        item: { name: flaringYangBud.name },
        amount: '5',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Perfect, I'll get Pi Lip to make a whole bunch of pills for me with this lot. Catch you later!"`,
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
];
