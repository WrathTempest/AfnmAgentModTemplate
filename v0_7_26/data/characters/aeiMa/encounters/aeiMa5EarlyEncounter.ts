import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import { infusedSpiritGrass } from '../../../items/material/spiritGrass';
import { eventViableShards } from '../../../items/pillarShards/pillarShards';
import {
  easternLuYuShanPassName,
  fifthMountainName,
  westernLuYuShanPassName,
} from '../../../locations/locationNames';
import { chenGuo } from '../../../monsters/pillarCreation/chenGuo';
import { fenglai } from '../../../monsters/pillarCreation/fenglai';
import { qiciNierou } from '../../../monsters/pillarCreation/qiciNierou';
import { qitanWufeng } from '../../../monsters/pillarCreation/qitanWufeng';
import { piLipName } from '../../piLip/piLipFlags';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa4LateEncounters } from './aeiMa4LateEncounters';

export const aeiMa5EarlyEncounters: CharacterEncounter[] = [
  ...aeiMa4LateEncounters,

  createCombatEvent(
    'qitanWufengAmbush',
    fifthMountainName,
    [
      {
        kind: 'text',
        text: `You find ${aeiMaName} crouched in a shallow stream, she appears to be adjusting herself for battle, before noticing you.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'hushing',
        text: `"{forename}, quickly get down! Just up stream is a particularly fierce ${qitanWufeng.name}. I noticed this qi stream is denser than others, and when the beasts visit, they let their guard down."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"What do you say we work together and take it out?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Good, then stay low and follow me. We'll stake it out and attack when it loosens up and starts to rest."`,
      },
      {
        kind: 'text',
        text: `Over the next hour, beasts come and go before ${aeiMaName} finally perks up next to you.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Finally, it's almost time." She whispers before continuing a few minutes later. "Now {forename}!"`,
      },
    ],
    [alpha(qitanWufeng)],
    [
      {
        kind: 'text',
        text: `Your ambush was a success, catching the ${qitanWufeng.name} completely off-guard. With excellent coordination, you take down the massive tiger beast.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"We got it!" She yells while laughing. "Good work, and thanks for waiting with me."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Take a couple of these, I tried a number of things trying to act as bait, but this stream worked the best."`,
      },
      {
        kind: 'addItem',
        item: {
          name: condensedQiElixirMap.pillarCreation.name,
        },
        amount: '2',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'll take a break now, but I'll definitely mark this place down for a revisit... Goodbye for now {forename}!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `Despite waiting until the perfect time, the ${qitanWufeng.name}'s reactions were lightning-quick, putting up a fierce resistance, before fleeing at the first opening you two reveal.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"Damn it! How did it notice us so quickly?? Back to the drawing board I guess, next time though we must be more careful. At least I learned this spot is a hotspot for everything living on this mountain."`,
      },
    ],
  ),

  {
    ...createCombatEvent(
      'qiciNierouNest',
      fifthMountainName,
      [
        {
          kind: 'text',
          text: `You reach ${aeiMaName} as she is just finishing extracting and storing a bundle of ${infusedSpiritGrass.name}.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'smiling',
          text: `"Oh hey {forename}. Are you also looking for rare herbs on the mountain, or are you on a mission for the sect?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Just exploring the area"`,
              children: [],
            },
            {
              text: `"Yeah, a sect mission"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: aeiMaName,
          text: `"Well, since you're here, I found a nest of ${qiciNierou.name}. Do you want to help me clear them out?"`,
        },
      ],
      [
        {
          kind: 'speech',
          character: aeiMaName,
          text: `"Alright, then follow me, it's a bit of a hike, but we should benefit greatly from clearing them out!"`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'serious',
          text: `"Here we are, prepare yourself!"`,
        },
      ],
      [qiciNierou, qiciNierou, qiciNierou, qiciNierou],
      [
        {
          kind: 'text',
          text: `The sudden assault on their own home left the ${qiciNierou.name} confused and unprepared, resulting in an easy clean up.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'startled',
          text: `"There were so many, how many did you get {forename}? I took down at least 6!"`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          text: `"I also found this lying in the middle of the nest, you can have it, thanks for the help."`,
        },
        {
          kind: 'dropItem',
          items: eventViableShards,
          count: '1',
        },
      ],
      [
        {
          kind: 'text',
          text: `Despite the sudden attack, the beasts rally faster than anticipated and force you and ${aeiMaName} out and back. The two of you rush away before more attention is drawn.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'thoughtful',
          text: `"Damnit, how often are they attacked like that? It was like they were just waiting for someone to dare try them!" She complains in a sudden outburst.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'stern',
          text: `"This time it wasn't meant to be, but I'll definitely get my revenge. I'm going to rest up and head back, thanks for joining me {forename}."`,
        },
      ],
    ),
    pity: true,
  },

  createCombatEvent(
    'chenGuoHerd',
    [easternLuYuShanPassName, westernLuYuShanPassName],
    [
      {
        kind: 'text',
        text: `Flanked by the towering pass walls you find ${aeiMaName} hiding behind a boulder ahead of you.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'hushing',
        text: `"{Forename}? Quickly get over here, and be quiet about it! I've been following this ${chenGuo.name} herd for a bit now, don't startle them!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"I've been hesitant to act due to their numbers, but now that you're here, I feel we can take them. What do you say?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Just what I wanted to hear! Let's make this a competition, whoever takes out more gets the lion's share of the loot!"`,
      },
    ],
    [chenGuo, chenGuo, chenGuo, chenGuo, chenGuo],
    [
      {
        kind: 'text',
        text: `With the combined might of your prowess, you sweep through the beasts before they begin fleeing in all directions.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Haha victory is mine! I took out four before the rest scattered, so its my win!"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"But I got five?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'startled',
                text: `"Five?? Last I looked you were still working on the third?!"`,
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `She then sighs before continuing. "Alright, a bets a bet, take this, you win." She says with a teasing smile.`,
              },
              {
                kind: 'dropItem',
                items: eventViableShards,
                count: '1',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                text: `"Just know when we do this again I won't go easy on you, I'll win for sure!"`,
              },
            ],
          },
          {
            text: `Smile and agree.`,
            children: [
              {
                kind: 'approval',
                character: aeiMaName,
                amount: `1`,
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"But you did pretty good yourself, you really had me sweating with how efficient you were."`,
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"I hope we can do something like this again, you really helped me out, and it turned into a lot of fun with you around."`,
              },
            ],
          },
        ],
      },
    ],
    [
      {
        kind: 'text',
        text: `All of your attacks feel like they are ineffective, and you are slowly overwhelmed by the beasts.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Quick {forename}, let's get out of here!" She says before unleashing a devastating blast.`,
      },
      {
        kind: 'text',
        text: `Dashing through the gap she made, you two manage to escape and flee far from the area before stopping to rest.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"What was that? It felt like nothing I did affected them in the slightest! I'm going to head back and train some more. If I can't get my revenge I'll feel stifled to death!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Thanks for trying to help {forename}, next time, we <i>will</i> beat those beasts down!"`,
      },
    ],
  ),

  createCombatEvent(
    'fenglaiGrazing',
    [easternLuYuShanPassName, westernLuYuShanPassName],
    [
      {
        kind: 'text',
        text: `Your travels are halted as you run into ${aeiMaName} setting up an elaborate trap in the pass.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Oh, {forename}, fancy seeing you here. Are you here to hunt and train as well?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `More or less`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"In that case, I have a proposition for you. I've set these lure traps all around here. When they go off, it <i>should</i> attract a whole load of ${fenglai.name} which will be excellent training opponents."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"What do you think, wanna join up?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Just the attitude I'd expect! Okay get ready, I'm setting them off!"`,
      },
      {
        kind: 'text',
        text: `A string of explosions rings out through the mountains and valley, and a disgusting smell permeates the air. Soon following, the roaring sound of a stampede echoes, growing louder and louder.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Here they are! Good luck {forename}!"`,
      },
    ],
    [fenglai, fenglai, fenglai, fenglai],
    [
      {
        kind: 'text',
        text: `Exhausting all your energy, you manage to survive the endless onslaught of beasts as the remnants flee further past you.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"That was amazing! I'm dead tired, but these are the things that polish a cultivator into a peak existance!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Here, take this by the way. One of them had this thing entangled in their horn, its my thanks for joining me through this exhilarating idea."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I have to digest what I learned from this, so I'm off to cultivate some. Thanks for humoring me {forename}!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The collective mass of so many beasts bearing down on you is too much and you are forced to flee to a save ledge above the stampede.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `${aeiMaName} lands next to you and says, "Ahhh, maybe I overestimated us a bit... I also didn't think these lures would drag over such a vast amount of them, this was almost suicidal..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"Luckily you're okay, or I wouldn't have been able to forgive myself. I'm going to head back to a healer and recover now before getting back to training. Our defeat shows that I wasn't strong enough yet. Take care {forename}."`,
      },
    ],
  ),

  createCombatEvent(
    'fenglaiAlphaHunt',
    [easternLuYuShanPassName, westernLuYuShanPassName],
    [
      {
        kind: 'text',
        text: `You find ${aeiMaName} in the pass digging at a wall crudely.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"{Forename}! Aha, this is a bit embarassing... You see, ${piLipName} said he needed some of this but I didn't really expect to find any, so I didn't bring any tools, so..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Never mind that I'll just come back for it, more importantly, you showing up is perfect timing. Nearby I found an Alpha ${fenglai.name}. Do you want to join me in trying to take it down?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Perfect! I've been itching to try to face something of this calibre around here, and its finally time!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'pointing',
        text: `"Its just over here, get ready, it won't like us showing up in its space!"`,
      },
      {
        kind: 'text',
        text: `Right as you make your presence known, out of a cave behing the beast emerges a second ${fenglai.name}, just as oppressive as the first.`,
      },
    ],
    [alpha(fenglai), alpha(fenglai)],
    [
      {
        kind: 'text',
        text: `Despite the unexpected arrival, your strikes connect solidly and you slowly beat down both beasts together.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"I'm sorry {forename}! I'd been keeping a loose eye on this spot, but never once did I see that second one, that could've been really dangerous!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Here, take this as an apology and thank you. I found it in the cave, it looks like they were guarding it."`,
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
        text: `"I hope we can do something like this again, next time I'll be more attentive, I promise!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The addition of the second Alpha tipped the scale thoroughly in their favor, and ${aeiMaName} and you are forced to flee.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"I'm sorry {forename}! I'd been keeping a loose eye on this spot, but never once did I see that second one, that was really dangerous!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"I'll be more careful next time, I'm really sorry."`,
      },
    ],
  ),
];
