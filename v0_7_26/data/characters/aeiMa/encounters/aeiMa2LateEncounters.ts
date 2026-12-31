import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getRealmQi } from '../../../../util/getMaxQi';
import { starDrapedPeakName } from '../../../locations/locationNames';
import { quijian } from '../../../monsters/meridianOpening/quijian';
import { xingKuilei } from '../../../monsters/meridianOpening/xingKuilei';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa2MidEncounters } from './aeiMa2MidEncounters';

export const aeiMa2LateEncounters: CharacterEncounter[] = [
  ...aeiMa2MidEncounters,

  // stardraped peak
  createCombatEvent(
    'quijianQiWell',
    starDrapedPeakName,
    [
      {
        kind: 'text',
        text: 'The strange star-lit land stretches out around you, silent bar for a faint heavenly hum. A silence broken by a familiar voice.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, fancy finding you here. Small world, isn't it! But you're here at the perfect time, I need a hand. I found one of the strongest qi pools I've ever seen, and I want it. The only problem is the giant ${quijian.name} sitting on top of it. You up for a challenge?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you through the bare expanse, before finally pausing and gesturing ahead. You peer over a rock, and freeze.',
      },
      {
        kind: 'text',
        text: 'A great Quijian floats above a shimmering pool, pulsing in time with the ebb and flow of the pool beneath it.',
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
        ...alpha(quijian),
        spawnCondition: { ...alpha(quijian).spawnCondition!, hpMult: 0.5 },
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
        amount: '' + Math.floor(getRealmQi('meridianOpening', 'Late') * 0.75),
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
    'xinKuilei',
    starDrapedPeakName,
    [
      {
        kind: 'text',
        text: `You're gliding through the star draped peak, when suddenly the darkness lights up with an incandescent blazing light. Squinting, you look up to see a meteor roaring down towards you, filling the entire sky with fire and destruction.`,
      },
      {
        kind: 'text',
        text: `Then it impacts.`,
      },
      {
        kind: 'text',
        text: `The ground shakes from the violence of that strike, sending you stumbling to the floor. A spray of dust and stones falls over you, tainting the air and inducing a series of violent coughs. Then, a familiar voice cuts in through the ringing in your ears.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"{forename}! {forename}, are you alright? That was a close one!" Aei Ma says, pulling you to your feet. "It looks like we have a ${xingKuilei.name}, fresh fallen from the heavens. Want to fight it together?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"It's going to be tough, but with us together I'm sure we can win. I'll soften it up, you finish it. Deal?"`,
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
        text: `"Let's do it!"`,
      },
    ],
    [
      {
        ...xingKuilei,
        spawnCondition: { hpMult: 0.7, buffs: [] },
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
        pose: 'laughing',
        text: `"That's how its done! Not even the heavens can stand before us! Good fighting, {forename}, and I'll see you around."`,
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
