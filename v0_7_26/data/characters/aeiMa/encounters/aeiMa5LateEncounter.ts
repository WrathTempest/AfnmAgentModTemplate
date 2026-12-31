import { CharacterEncounter } from '../../../../types/character';
import { alpha, alphaPlus } from '../../../../util/alphaBuff';
import { eventViableShards } from '../../../items/pillarShards/pillarShards';
import { northernExpanseName, purityCaveName } from '../../../locations/locationNames';
import { lowerYanshiYunIsland } from '../../../locations/pillarCreation/lowerYanshiYunIsland';
import { daluHuoxin } from '../../../monsters/pillarCreation/daluHuoxin';
import { fengjiao } from '../../../monsters/pillarCreation/fengjiao';
import { liJiao } from '../../../monsters/pillarCreation/liJiao';
import { linghuangWeaver } from '../../../monsters/pillarCreation/linghuangWeaver';
import { longwen } from '../../../monsters/pillarCreation/longwen';
import { shenzhi } from '../../../monsters/pillarCreation/shenzhi';
import { shujingOscillatorEmperor } from '../../../monsters/pillarCreation/shujingOscillator';
import { tianshanJunwang } from '../../../monsters/pillarCreation/tianshanJunwang';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa5MidEncounters } from './aeiMa5MiddleEncounter';

export const aeiMa5LateEncounters: CharacterEncounter[] = [
  ...aeiMa5MidEncounters,

  {
    ...createCombatEvent(
      'alphaTerritoryFight',
      lowerYanshiYunIsland.name,
      [
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'hushing',
          text: `"{forename}, get down, there are some nasty ones ahead. Looks like we've stumbled on some sort of territory conflict."`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'thoughtful',
          text: `"Though... with you here, perhaps we can reap all the rewards, let's try taking them out?"`,
        },
      ],
      [
        {
          kind: 'speech',
          character: aeiMaName,
          text: `"Great! With us working together, we shouldn't have too much trouble."`,
        },
        {
          kind: 'teamUp',
          character: aeiMaName,
        },
        {
          kind: 'text',
          text: `As you approach, the beasts stop fighting and turn to face you two. Stopping their fight, they immediately rush you first.`,
        },
      ],
      [alpha(linghuangWeaver), alpha(tianshanJunwang)],
      [
        {
          kind: 'text',
          text: `With a final celestial blast, the second beast falls and silence looms.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'laughing',
          text: `"See, that wasn't so hard! Great work out there {forename}."`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'smiling',
          text: `"Looks like this is what they were fighting over, here, as thanks you can take it."`,
        },
        {
          kind: 'dropItem',
          items: eventViableShards,
          count: '1',
        },
        {
          kind: 'speech',
          character: aeiMaName,
          text: `"I'll make profit by taking these two back to the sect. I'm sure they'll gladly accept components like these."`,
        },
      ],
      [
        {
          kind: 'text',
          text: `The combined efforts of the two beasts overpower the two of you, quickly regrouping, you both flee from combat.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'thoughtful',
          text: `"They were fighting so fiercely, but they instantly stopped to challenge us! What is that nonsense??"`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'angry',
          text: `Punching a nearby tree, she continues: "They really did a number on me {forename}, I'm going to go get patched up. Let's try this again in the future."`,
        },
      ],
    ),
    pity: true,
  },

  createCombatEvent(
    'rampagingAlphaEmperor',
    lowerYanshiYunIsland.name,
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Hey {forename}! I've got quite the target. Do you wanna join me in taking it out?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"The power emanating from it is far higher than anything else I've seen, so I feel better having you with me in this fight."`,
      },
    ],
    [alphaPlus(shujingOscillatorEmperor)],
    [
      {
        kind: 'text',
        text: `Juggling the beast's attention back and forth, you successfully whittle it down until it drops.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"What a tough defense, it took forever to finally break through and finish that."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I found this inside of it, seems this is how its qi was getting inflated the way it was."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'll work on disassembling this thing. The sect would go mad over these materials getting delivered. You can head out, I'll catch you around {forename}."`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The beast's raging qi empowered its defenses and barriers to a point you couldn't break. Rushing back to disengage, you meet back up with ${aeiMaName} some distance away.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I can't believe how thick its barriers were. Everything I threw at it did nothing! I'm gonna spend some more time training and gathering materials, I won't let myself stay this weak!"`,
      },
    ],
  ),

  createCombatEvent(
    'liJiaoHerdCull',
    northernExpanseName,
    [
      {
        kind: 'text',
        text: `As the vast plains stretch before you, you find ${aeiMaName} watching a herd of ${liJiao.name} far in the distance.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Hey {forename}, fancy seeing you here. You want to join me in taking those things out?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Great, this will be perfect training!"`,
      },
    ],
    [liJiao, liJiao, liJiao, liJiao],
    [
      {
        kind: 'text',
        text: `You strike heavily and the final ${liJiao.name} falls before you. To your side ${aeiMaName} finishes her last foe as well.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Wow! What a rush! Thank you for joining me {forename}, this has helped me a ton! You can have this, I was saving it for the next auction, but I didn't really need it."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"I'm going to head back and digest my gains, take care {forename}!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The herd quickly overwhelms you and you are forced to flee.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"Ahhh a bit too much, huh? Guess we just need to train more, otherwise some beasts wouldn't have us in this state."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'll head back first, we should do this again sometime though. Without the uh... bruising."`,
      },
    ],
  ),

  createCombatEvent(
    'longwenVerminExtermination',
    northernExpanseName,
    [
      {
        kind: 'text',
        text: `The tall grass obscures much of the plains around you, but you catch the fiery red hair of ${aeiMaName} sticking out ahead of you.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"Huh? {forename}, how did you find me in all this grass?? Actually, nevermind that, you came at the perfect time!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I've been tracking these damned rodents, and I've finally trapped them outside of their tunnels! I was just about to try to fight them, but I'd love to have you at my back?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Alright! We'll split them evenly, lets get them!"`,
      },
    ],
    [longwen, longwen, longwen],
    [
      {
        kind: 'text',
        text: `Despite their slippery nature, you finally strike the final ${longwen.name} down and turn to see ${aeiMaName} has already finished hers off.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Maybe I should've handled one more for you, slowpoke!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Jokes aside, thanks for joining me. I've got this here, you can have it as thanks."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"With those disgusting vermin gone, I can at least travel around here without worries... Farewell {forename}!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The ${longwen.name} continue to dig in and out of the dig, throwing you off and eventually forcing you to flee.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Those disgusting things are <i>impossible</i> to deal with! Mark my words I'll be back! I can't live under the sun with those creepy beasts!"`,
      },
    ],
  ),

  createCombatEvent(
    'slipperyLongwenAlpha',
    northernExpanseName,
    [
      {
        kind: 'text',
        text: `The ground trembles occasionally as you progress through the plains. Up ahead you spot ${aeiMaName}, who appears to be sensing the vibrations in the earth.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'hushing',
        text: `"Be quiet for a second {forename}, I'm listening..."`,
      },
      {
        kind: 'text',
        text: `${aeiMaName} shuffles around for a while before finally standing up, looking triumphant.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Okay, I've got it now! I've been tracking this damned beast for a month. So, care to join me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Good, let's cut it down!"`,
      },
    ],
    [alpha(longwen)],
    [
      {
        kind: 'text',
        text: `You step back as the beast crumbles.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"These damned things are a pain normally, and this one took it that much further..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I found this near the tunnel it burrowed out of, you can have it {forename}."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Thanks for joining me, this would've been way worse alone."`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The ${longwen.name} digs through the earth in unpredictable patterns, chipping away at your defenses. Eventually you are forced to flee with ${aeiMaName}.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'angry',
        text: `"I <i>HATE</i> those vermin! So disgusting. I can't believe we couldn't take it down."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"I'm heading back to town first, I need to clean off..."`,
      },
    ],
  ),

  createCombatEvent(
    'massOfGolems',
    purityCaveName,
    [
      {
        kind: 'text',
        text: `You endure the stifling heat to search through the ${purityCaveName} and find ${aeiMaName} inspecting a nearby lava pool.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"Oh {forename}, thank god. I'm burning up and was about to leave with no success."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"But... with you here, I can hold out! I was here trying to take care of some ${shenzhi.name}, I heard they were tough foes and figured I needed to come here and experience it."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"So how about it, you want to join me in battle?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Great, I'll lure them out immediately!"`,
      },
    ],
    [shenzhi, shenzhi, shenzhi, shenzhi],
    [
      {
        kind: 'text',
        text: `The ${shenzhi.name} are as tough as the rumors say, but working closely with ${aeiMaName} you wipe out all the beasts.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"They weren't as formidable as I'd thought. I was hoping for more of a challenge!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Also, one of them crumbled and this fell out of it, you can have it as thanks."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"Now, I'm getting the hell out of here, it is way too hot!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The combined might of the ${shenzhi.name} prove too much for ${aeiMaName} and you, forcing you to flee.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"The rumors were right, those things <i>are</i> <b>TOUGH</b>. Thanks for joining me {forename}, at least I got to experience that. Next time I'll emerge victorious!"`,
      },
    ],
  ),

  createCombatEvent(
    'lavaBeastsDaluHuoxin',
    purityCaveName,
    [
      {
        kind: 'text',
        text: `Your exploration is interrupted by a constant rhythmic scratching. Following the noise, you find ${aeiMaName} digging out paths for the lava to flow into.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Oh hey {forename}, good to see you!"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Ask what she is doing.`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                text: `"Oh, I'm searching for ${daluHuoxin.name}. I noticed they hide in lava pools and attack passerby, so I thought digging these might force them out as the lava is redirected."`,
              },
            ],
          },
          {
            text: `Silently watch.`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: `${aeiMaName} finishes digging, resulting in a pit almost a person deep, and steps back to watch.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Now if I'm right, there should be a few pissed off ${daluHuoxin.name} coming shortly. Do you want to stick around and challenge them with me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Good! Get ready, they'll emerge shortly!"`,
      },
    ],
    [daluHuoxin, daluHuoxin, daluHuoxin, daluHuoxin],
    [
      {
        kind: 'text',
        text: `The overwhelming heat of the ${daluHuoxin.name} is stifling, but through combined effort their forms are scattered and the cave falls silent.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"That brought a few more than I expected, its a good thing you were here {forename}. As thanks, you can have this. I found it while exploring in here earlier, but it doesn't suit my needs."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Come find me if you want to do something like this again, it was fun!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The surging waves of ${daluHuoxin.name} overwhelm you, and you are forced to flee with ${aeiMaName}.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"I'm lucky you were here... If I tried that alone I would have had a way worse time getting away..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Thanks anyway {forename}, next time I'll be more prepared, see ya around!"`,
      },
    ],
  ),

  createCombatEvent(
    'alphaFengjiaoFlameSpirit',
    purityCaveName,
    [
      {
        kind: 'text',
        text: `You head deeper into the cave and you notice the temperature start to sharply increase. As you turn a corner you come across ${aeiMaName} who is focused on something further down the path.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"{forename}? It's good you are here. Some sort of flame spirit is going out of control ahead. I don't think I can handle it myself, but I couldn't bring myself to leave either..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Why don't we try taking it out together?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Alright, be prepared for a tough fight! Let's go!"`,
      },
    ],
    [alpha(fengjiao)],
    [
      {
        kind: 'text',
        text: `The flames scatter and you head over to check up on ${aeiMaName}.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"That thing was seriously strong. I haven't seen them around here before, I wonder where they come from..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Either way, its gone now, so thanks for helping out {forename}! Take this as thanks, I was planning on auctioning it off, but it might be useful for you!"`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Come look for me if you wanna do something like this again, it was a lot of fun!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The ${fengjiao.name}'s flames burn away at your defenses and the two of you are forced to flee.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"Holy... That was so hot, I thought I was gunna turn to ashes near the end there... I'm glad you're okay {forename}."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"This was a good wakeup call, every loss is a reason to train harder! I'm going to head back first, take care out here {forename}!"`,
      },
    ],
  ),
];
