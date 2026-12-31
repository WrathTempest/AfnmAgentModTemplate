import { CharacterEncounter } from '../../../../types/character';
import { alpha, alphaPlus } from '../../../../util/alphaBuff';
import { getRealmQi } from '../../../../util/getMaxQi';
import { getNumericReward } from '../../../../util/getNumericReward';
import { shardsIII } from '../../../items/technique/shard';
import {
  jiaoRestStopName,
  mountainviewPassName,
  northernRoadName,
} from '../../../locations/locationNames';
import { awakenedBoulder } from '../../../monsters/qiCondensation/awakenedBoulder';
import { keshu } from '../../../monsters/qiCondensation/keshu';
import { maLingzhu } from '../../../monsters/qiCondensation/malingzhu';
import { maLingzhuLord } from '../../../monsters/qiCondensation/malingzhuLord';
import { genericOldMan2 } from '../../genericOldMan2';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa2LateEncounters } from './aeiMa2LateEncounters';

export const aeiMa3EarlyEncounters: CharacterEncounter[] = [
  ...aeiMa2LateEncounters,

  // mountainview pass
  createCombatEvent(
    'awakenedBoulderSwarm',
    mountainviewPassName,
    [
      {
        kind: 'text',
        text: 'As you are gliding along the road through the pass, a great crashing rumble fills the air. To the side of the road a great cloud of dust races down towards you. An avalanche. Then, a familiar red haired girl bursts from the dust and lands beside you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"{forename}! Heads up! Those boulders are awakened, the avalanche will chase you if you try to run. We got to face it and break through. Are you up to stand with me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"They won't know what hit them!"`,
      },
    ],
    [awakenedBoulder, awakenedBoulder, awakenedBoulder, awakenedBoulder],
    [
      {
        kind: 'text',
        text: 'When the last beast falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha! We sure made short work of them. {forename}, you are one deadly fighter. Well, I'd say half the shards are yours, looks like an even spread too."`,
      },
      {
        kind: 'addMultipleItem',
        items: shardsIII.map((e) => ({ item: { name: e.name }, amount: '1' })),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Well, that was exhilarating. Always fun to fight beside you, {forename}. See you around!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the avalanches assault, only barely being saved by Aei Ma fending them off and dragging you to safety.',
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
    'keshuAlphas',
    mountainviewPassName,
    [
      {
        kind: 'text',
        text: 'You are gliding through the pass when a voice calls out to you. Turning, you find a familiar blaze of red hair coming towards you, Aei Ma.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, perfect timing! I was actually on the way to do a little hunt on Pi Lip's request. A few Keshu, he wants their claws. Fancy joining me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Excellent, they're just up ahead. There's four, so I think taking two each is fair, don't you?"`,
      },
    ],
    [alpha(keshu), alpha(keshu)],
    [
      {
        kind: 'text',
        text: 'When the last beast falls before you, Aei Ma lets out a shout of adulation.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha! We sure made short work of them. {forename}, you are one deadly fighter. Here, an advance for half the reward, you certainly earned it."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(500, 'qiCondensation', 'Early'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Now, I'd best get these bodies back to the Pi Lip and claim my portion. See you around!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the assault, only barely being saved by Aei Ma fending them off and dragging you to safety.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),

  // northern road
  createCombatEvent(
    'maLingzhuHerd',
    northernRoadName,
    [
      {
        kind: 'text',
        text: 'You are gliding along the Northern Road when the pounding of feet comes from behind you. Spinning, you find Aei Ma running towards you, before skidding to a stop by your side.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Ma Lingzhu herd, attacking a caravan up ahead. You in?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Together you burst into a sprint, cresting the hill ahead. On the road beyond a caravan is bouncing desperately over the hard-packed ground, a herd of Ma Lingzhu stampeding around it, slamming into its sides again and again, sending it reeling.',
      },
      {
        kind: 'speech',
        character: genericOldMan2.name,
        pose: 'shouting',
        text: `"Someone, anyone, help! Please!" The drivers shouts, waving in your direction.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"{forename} get the left side, I'll go right!"`,
      },
    ],
    [maLingzhu, maLingzhu, maLingzhu, maLingzhu],
    [
      {
        kind: 'text',
        text: 'When the last of the herd falls before you, the caravan rolls to a stop, and the driver steps down.',
      },
      {
        kind: 'speech',
        character: genericOldMan2.name,
        pose: 'bowing',
        text: `"Thank you, oh thank you cultivators. You literally saved my life. I don't have much to repay you, not until I can sell my wares, but I can spread the word of your courageous exploits."`,
      },
      {
        kind: 'reputation',
        amount: '1',
        name: jiaoRestStopName,
        max: 'exalted',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Take care." Aei Ma says as the caravan pulls away again. Turning to you, she flashes a smile. "{forename}, I'm going to head back to my camp. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'The herd overwhelms you, and you fall, barely avoiding being trampled by a flurry of stamping hooves. Then, the shapes are gone, blasted away by an intense flash of light. Then Aei Ma is standing over you, pulling you to your feet.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"Damn it, {forename}, that was a close one." She turns to the caravan, only to sigh as it disappears over the hill. "And there goes our hope for a reward."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
  createCombatEvent(
    'maLingzhuLordAlpha+',
    northernRoadName,
    [
      {
        kind: 'text',
        text: 'You are gliding along the long stretch of the Northern Road, when you are brought to a halt by a sudden sound. Turning your mount, you find a familiar head of red hair approaching you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, fancy finding you here. Small world, isn't it! But you're here at the perfect time, I need a hand. I found a natural qi spring, out over that way. The only problem is a giant ${maLingzhuLord.name} patrolling around it. You up for a challenge?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you over the plains and around an outcropping of rock, before finally pausing and gesturing ahead. You peer in the direction she points, and freeze.',
      },
      {
        kind: 'text',
        text: "One of the largest Ma Lingzhu you've ever seen strides around a great shining pool of qi-infused water, letting out strangely shrill whinys. It must be close to the threshold of breaking through.",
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
        ...alphaPlus(maLingzhuLord),
        spawnCondition: { ...alphaPlus(maLingzhuLord).spawnCondition!, hpMult: 0.5 },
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
        amount: '' + Math.floor(getRealmQi('qiCondensation', 'Early') * 0.75),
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
];
