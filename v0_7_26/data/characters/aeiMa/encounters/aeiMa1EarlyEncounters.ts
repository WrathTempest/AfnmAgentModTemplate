import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getNumericReward } from '../../../../util/getNumericReward';
import {
  crossroadsName,
  xiDianOutpostName,
  liangTiaoVillageName,
  heianForestName,
  shouPlainsName,
} from '../../../locations/locationNames';
import { gorashi } from '../../../monsters/bodyForging/gorashi';
import { leachong } from '../../../monsters/bodyForging/leachong';
import { ratascar } from '../../../monsters/bodyForging/ratascar';
import { xiaobu } from '../../../monsters/bodyForging/xiaobu';
import { genericOldMan } from '../../genericOldMan';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';

export const aeiMa1EarlyEncounters: CharacterEncounter[] = [
  // crossroads
  createCombatEvent(
    'ratascarNest',
    crossroadsName,
    [
      {
        kind: 'text',
        text: 'You are walking through the Crossroads when you spot a familiar flash of red hair in the distance. Aei Ma is crouched behind a rock, staring out at a hillside, completely oblivious to your approach. You step forward and greet her.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'hushing',
        text: `"Shush! Get down!" She says in a loud whisper, gesturing with her hands. "You'll spook them!"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Spook who?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `Aei Ma gestures at the hillside. "Ratascar nest, just over there. There's an alpha leading them that's spitting out babies like there's no tomorrow, and it's getting to a dangerous level. Xidian Outpost put out a bounty on its head."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"The alpha just entered, so I think I'm just about ready to take them. Do you fancy fighting alongside me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"I knew I could count on you. I'll take the alpha, you keep the rest of the pack off my back. Deal?"`,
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
        text: `"Then lets hit them before they know it!"`,
      },
    ],
    [alpha(ratascar), ratascar, ratascar, ratascar],
    [
      {
        kind: 'text',
        text: 'When the last of the horde falls before you, you turn to find Aei Ma standing over the corpse of the alpha, a triumphant smile lighting her face.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"What a fight! You were amazing {forename}, quite the dependable ally. Here, this is half the reward I'll get for turning in this things head. You may as well have it now."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(300, 'bodyForging', 'Early'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Now, I'd best get this to them before it starts to stink <i>too</i> much. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'The horde overwhelms you, and you stumble back into Aei Ma.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"Damn it, {forename}! Lets get you out of here."`,
      },
      {
        kind: 'text',
        text: 'She drags you from the nest, barely fending off the pack, and together you stumble to safety.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Next time, lets not mess up like that, agreed." Aei Ma says with a glare, and leaves.`,
      },
    ],
  ),
  createCombatEvent(
    'gorashiPack',
    crossroadsName,
    [
      {
        kind: 'text',
        text: 'You are walking through the Crossroads when the pounding of feet comes from behind you. Spinning, you find Aei Ma running towards you, before skidding to a stop by your side.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Gorashi pack, attacking a caravan up ahead. You in?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Together you burst into a sprint, cresting the hill ahead. On the path beyond a caravan is bouncing desperately over the hard-packed ground, a swarm of Gorashi snapping at its wheels.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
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
    [gorashi, gorashi, gorashi, gorashi],
    [
      {
        kind: 'text',
        text: 'When the last of the horde falls before you, the caravan rolls to a stop, and the driver steps down.',
      },
      {
        kind: 'speech',
        character: genericOldMan.name,
        pose: 'bowing',
        text: `"Thank you, oh thank you cultivators. You literally saved my life. I don't have much to repay you, not until I can sell my wares, but I can spread the word of your courageous exploits."`,
      },
      {
        kind: 'reputation',
        amount: '1',
        name: xiDianOutpostName,
        max: 'exalted',
      },
      {
        kind: 'reputation',
        amount: '1',
        name: liangTiaoVillageName,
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
        text: 'The horde overwhelms you, and you fall, barely holding off a jaw snapping at your neck. Another springs atop you, before being blasted away by an intense flash of light. Then Aei Ma is standing over you, pulling you to your feet.',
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

  // heian forest
  createCombatEvent(
    'leachongAlphas',
    heianForestName,
    [
      {
        kind: 'text',
        text: 'A voice calls to you as you weave through the trees of the forest.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, how are you doing? You busy?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I am, sorry"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'shrugging',
                text: `"Shame. Another time then."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: `"No, what's up?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"I'm here on a request to deal with a strange event. Three herbalists have gone missing whilst harvesting in a clearing over yonder. No one has seen anything, but it sounds like leachong activity. Really strong leachong. I could do with a hand, if you're free."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'Aei Ma leads you through the forest to a clearing. Signs of a fight are visible all over the ground, from the torn earth, to the bits of cloth, to streaks of dried blood.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"Well, sure looks like the right place. Now, where are the-"`,
      },
    ],
    [alpha(leachong), alpha(leachong)],
    [
      {
        kind: 'text',
        text: 'The empowered leachong fall before your combined assault.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"What a fight! You were amazing {forename}, quite the dependable ally. Here, this is half the reward I'll get for turning in these things. You may as well have it now."`,
      },
      {
        kind: 'money',
        amount: '' + getNumericReward(500, 'bodyForging', 'Early'),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Now, I'd best get these to them before it starts to stink <i>too</i> much. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the vicious assault, only barely being saved by Aei Ma fending off the beasts and dragging you to safety.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"Damn it, {forename}, that was a close one. And the leachong have probably moved on to find a new hunting ground."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),

  // shou plains
  createCombatEvent(
    'xiaobuStampede',
    shouPlainsName,
    [
      {
        kind: 'text',
        text: 'You are walking through the plains when suddenly the ground begins to shake. Then, a familiar head of red hair flies over a hill ahead, and charges towards you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Stampede! ${xiaobu.name} stampede! I'm going to try to stop them here, want to help?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"If we take down the lead beasts, we can halt the herd in its tracks. Hit them hard, hit them fast."`,
      },
    ],
    [xiaobu, xiaobu, xiaobu, xiaobu],
    [
      {
        kind: 'text',
        text: 'Beneath your combined assault the stampede grinds to a halt, and the remaining members flee off in all directions.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha ha, we did it! {forename}, you are damned tough, I'm impressed. I'll head back to town and spread news of what we did, should grow our reputation a little. See you around."`,
      },
      {
        kind: 'reputation',
        amount: '1',
        name: xiDianOutpostName,
        max: 'exalted',
      },
      {
        kind: 'reputation',
        amount: '1',
        name: liangTiaoVillageName,
        max: 'exalted',
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall before the herd, only barely saved by Aei Ma pulling you out of its path. The Xiaobu thunder past, entirely ignoring you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"Damn it, {forename}, that was a close one. And now they are going to ruin some other cultivator's day."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
];
