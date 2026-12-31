import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getRealmQi } from '../../../../util/getMaxQi';
import { getNumericReward } from '../../../../util/getNumericReward';
import {
  jingdiRoostName,
  nineMountainSectName,
  sinnersPitName,
} from '../../../locations/locationNames';
import { siwangZhiling } from '../../../monsters/qiCondensation/siwangZhiling';
import { yingshenWindcaller } from '../../../monsters/qiCondensation/yingshenWindcaller';
import { innerMaleSectDiscipleActor } from '../../../sect/sectEventDiscipleActors';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa3MidEncounters } from './aeiMa3MidEncounters';

export const aeiMa3LateEncounters: CharacterEncounter[] = [
  ...aeiMa3MidEncounters,

  // jingdi roost
  createCombatEvent(
    'yingshenWindcallerAlpha',
    jingdiRoostName,
    [
      {
        kind: 'text',
        text: 'The strangely quiet forest atop the Jingdi Rise surrounds you, the wind slipping through the trees seeming to almost sing to you. A lullaby that is only broken by a familiar voice.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, fancy finding you here. Small world, isn't it! But you're here at the perfect time, I need a hand. I found one of the strongest qi pools I've ever seen, and I want it. The only problem is the powerful ${yingshenWindcaller.name} sitting on top of it. You up for a challenge?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you through the trees, before finally pausing and gesturing ahead. You peer over a rock, and freeze.',
      },
      {
        kind: 'text',
        text: 'A great Yingshen Windcaller stands above a shimmering pool, wind whipping around it in time with the ebb and flow of the pool beneath it.',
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
        ...alpha(yingshenWindcaller),
        spawnCondition: { ...alpha(yingshenWindcaller).spawnCondition!, hpMult: 0.5 },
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
        amount: '' + Math.floor(getRealmQi('qiCondensation', 'Late') * 0.75),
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

  // sinners pit
  createCombatEvent(
    'siwangZhilingAlpha',
    sinnersPitName,
    [
      {
        kind: 'text',
        text: 'You are gliding around the rim of the Sinners Pit when the pounding of feet comes from behind you. Drawing your mount to a halt, you find Aei Ma running towards you, before skidding to a stop by your side.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Swarm of Siwang Zhiling, trapping some sect disciples up ahead. You in to help?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Together you burst into a sprint, dodging around rocks and leaping over cracks. Then the battle comes into view. A trio of disciples, weak and barely holding off a swarm of engorged Siwang Zhiling. And every step they are forced back brings the closer to the brink.',
      },
      {
        kind: 'speech',
        character: innerMaleSectDiscipleActor,
        pose: 'shouting',
        text: `"Someone, anyone, help! Please!" The disciple shouts, waving in your direction. "We can't hold them off much longer!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"{forename} get the left side, I'll go right!"`,
      },
    ],
    [siwangZhiling, siwangZhiling],
    [
      {
        kind: 'text',
        text: 'When the last of the swarm falls before you, the disciples collapse to the ground, relief lighting up their weary faces.',
      },
      {
        kind: 'speech',
        character: innerMaleSectDiscipleActor,
        pose: 'smiling',
        text: `"Thank you, oh thank you. You literally saved our lives. Here, it isn't much, but its all I have left."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(750, 'qiCondensation', 'Late'),
      },
      {
        kind: 'reputation',
        amount: '1',
        name: nineMountainSectName,
        max: 'exalted',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Take care." Aei Ma says as the disciples limp off. Turning to you, she flashes a smile. "{forename}, I'm going to head back to my camp. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'The swarm overwhelms you, and you fall. Then, they turn away from you, and slam into the disciples. With a despairing wail, the trio and the beasts all tumble over the edge and drop into the darkness. Then, all that is left is silence.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}! I know this is a brutal place, but we could have helped them!" Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
];
