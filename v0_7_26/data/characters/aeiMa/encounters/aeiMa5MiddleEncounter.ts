import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { eventViableShards } from '../../../items/pillarShards/pillarShards';
import {
  luYuShanEastUpperPassName,
  luYuShanWestUpperPassName,
  xiDianOutpostRuinsName,
} from '../../../locations/locationNames';
import { luYuShanCenter1 } from '../../../locations/pillarCreation/luYuShanLocations/luYuShanCenter1';
import { luYuShanCenter2 } from '../../../locations/pillarCreation/luYuShanLocations/luYuShanCenter2';
import { gorashi } from '../../../monsters/bodyForging/gorashi';
import { baiXiong } from '../../../monsters/pillarCreation/baiXiong';
import { twistedGorashi } from '../../../monsters/pillarCreation/twistedGorashi';
import { twistedRatascar } from '../../../monsters/pillarCreation/twistedRatascar';
import { yuhou } from '../../../monsters/pillarCreation/yuhou';
import { zhiQiang } from '../../../monsters/pillarCreation/zhiQiang';
import { zhuhuang } from '../../../monsters/pillarCreation/zhuhuang';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa5EarlyEncounters } from './aeiMa5EarlyEncounter';

export const aeiMa5MidEncounters: CharacterEncounter[] = [
  ...aeiMa5EarlyEncounters,

  createCombatEvent(
    'twistedRatascarAttack',
    xiDianOutpostRuinsName,
    [
      {
        kind: 'text',
        text: `Within a burnt house you find ${aeiMaName}. She appears to be studying a ${twistedRatascar.name} corpse.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"{forename}, hey." Her voice is broken, and also slightly distressed.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"These ratascar are nothing like they were. Even studying them like so, they are no different internally. I don't understand why they are suddenly so shockingly powerful. If this kind of thing keeps happening, what will happen to the villages of this world, will <i>we</i> even be able to hold out?"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"All we can do now is keep containing it and completing the sect culling missions. I'm out here on one right now, want to assist me in completing it?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Thank you {forename}. We can't help everywhere, but we can do what we can."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"My target is a short distance away, I've been tracking it until it became a bit more isolated, but with you here, we can just rush right over."`,
      },
    ],
    [alpha(twistedRatascar)],
    [
      {
        kind: 'text',
        text: `With superb coordination, you manage to take out the ${twistedRatascar.name}.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Great work {forename}. That's one less threat that could've escaped and ruined some village nearby."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"Unfortunately I've been saving my sect favour, so I can't share any with you, but I have this instead. Hopefully it's a worthy reward for helping me."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'll be in the area frequently, if you ever want to cooperate again {forename}. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: `"The ${twistedGorashi.name} is beyond the plan's bounds, and its power is too great. It quickly weakens you two and escapes its encirclement.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"No! What if it runs towards a random village! I'll catch up {forename}, you stay here and treat your wounds."`,
      },
    ],
  ),

  createCombatEvent(
    'twistedGorashiWave',
    xiDianOutpostRuinsName,
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"{forename}! There's a pack of ${twistedGorashi.name} coming right this way. Can you help me? If we get rid of this many, I can turn in their parts for rewards with the sect."`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"I'll rush the front, you loop around and grab as many as you can to pull them off of me. Good luck!"`,
      },
    ],
    [twistedGorashi, twistedGorashi, twistedGorashi, twistedGorashi],
    [
      {
        kind: 'text',
        text: `Splitting the pack proved to be a good idea, as you quickly work your way to the front and find ${aeiMaName} on the ground breathing heavily with a smile on her face.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"I'm surprised they were as strong as they were. Whatever happened, they're nowhere near the ${gorashi.name} we used to know."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I did a quick pass before sitting down, looks like one of them ate this. It's a bit gross for me, but if you want it, you can take it."`,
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
        text: `"Thanks for the help {forename}. I'll see you around, we should work together again sometime."`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The horde of ${twistedGorashi.name} overwhelm you just as ${aeiMaName} finishes her portion.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `Rushing over to you and blocking the final few beasts she yells. "You bit off more than you can chew {forename}. I'll chase them away, you tend to your wounds."`,
      },
    ],
  ),

  createCombatEvent(
    'baiXiongRoost',
    [luYuShanCenter1.name, luYuShanCenter2.name],
    [
      {
        kind: 'text',
        text: `You stumble upon ${aeiMaName} sitting on a rock under some shade, she appears to be examining something on far peak.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Hmm? {Forename}, good to see you, you're actually here at the perfect time. Up there I've noticed is a roosting spot for the local ${baiXiong.name}. I'm thinking about climbing up there and diving into battle, care to join me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Good good! Let's get right to it then. I've been watching, and there should be quite a number of them there right now, so I'm sure it'll be intense!"`,
      },
    ],
    [baiXiong, baiXiong, baiXiong, baiXiong],
    [
      {
        kind: 'text',
        text: `Despite the flurry of feathers and noise, the roost slowly calms down as the fighting comes to a close. These birds barely stood a chance against the two of you.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"For all the fanfare they made, I was thinking it'd be tougher than that. Either way, it was a decent experience, and they had some oddities lying around that I grabbed. Here, you can have this one."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"A little lackluster in comparison to some of our other adventures, but I gained nonetheless. I hope we can do this again sometime {forename}!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The two of you are drowned out by the flapping of wings, flurry of feathers, and blur of claws flashing by. You quickly retreat and flee into a cave.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Those birds are far fiercer than any of the ones I've fought alone. I guess I still need more training. Next time we won't lose, isn't that right {forename}?"`,
      },
    ],
  ),

  createCombatEvent(
    'zhiQiangSnakePit',
    [luYuShanCenter1.name, luYuShanCenter2.name],
    [
      {
        kind: 'text',
        text: `You find ${aeiMaName} overlooking a hole that descends deep into darkness.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Fancy seeing you here {forename}! I haven't seen anyone else come out this way, usually trying to avoid the large number of ${zhiQiang.name}."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"But what scares others off is precisely what I pursue for training! Would you like to join me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Exactly what I wanted to hear! I've tracked down this is a major nest in the area, but its too dark to see, so I have no clue how many are down there."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Only way to find out is to jump down, lets clear it all out!"`,
      },
      {
        kind: 'text',
        text: `${aeiMaName} quickly jumps in and you hastily follow. After landing, your eyes slowly adjust to the darkness and the sound of hissing comes from all around you.`,
      },
    ],
    [zhiQiang, zhiQiang, zhiQiang, zhiQiang, zhiQiang, zhiQiang, zhiQiang],
    [
      {
        kind: 'text',
        text: `Combat seemed never ending, with waves and waves of the snake beasts assault the two of you. Eventually, the cave falls silent, and you look around at the carnage around you.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"That ended up being a lot more than I expected, good work pulling through {forename}!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'pointing',
        text: `"At the center over there I found some stuff, you can take this as thanks for joining me."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"This was the perfect challenge, don't you think? You should find me again sometime, this was fun!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The writhing snakes are never ending. With every snake cut down another three take its place. At the brink of being overwhelmed, ${aeiMaName} and you are forced to flee.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'angry',
        text: `"Damnit! I didn't think there would be <i>THAT</i> many down there... I'll get my revenge, just you wait! I just need to train some more!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'll see you around {forename}, I have to train some more clearly. Let's do this again sometime."`,
      },
    ],
  ),

  createCombatEvent(
    'zhiQiangAlphaSnake',
    [luYuShanCenter1.name, luYuShanCenter2.name],
    [
      {
        kind: 'text',
        text: `Your travels through the range are paused as you stumble upon ${aeiMaName} inspecting some burrows.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"What a pleasant surprise, hey {forename}!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Did you also receive word of the dangerous ${zhiQiang.name} around here?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"There's an alpha around here?"`,
            children: [],
          },
          {
            text: `"No."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Oh, so you didn't know? Yeah, theres an alpha that caused some damages to a small trade party, and I tracked the beast back to here. I've had some trouble pinpointing it though, it left all the tunnels and I haven't seen it yet."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Care to join me? We can start knocking the tunnels out one by one til we find it?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Perfect, then no time like the present! Let's start clearing these out!"`,
      },
      {
        kind: 'text',
        text: `${aeiMaName} and you spend the better part of the day traveling through each tunnel one by one. After countless failures, and even a few cave in scares, you come across the hulking frame of a sleeping snake.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'hushing',
        text: `"What luck, its sleeping! Let's strike while we have the advantage!"`,
      },
    ],
    [{ ...alpha(zhiQiang), spawnCondition: { hpMult: 0.88, buffs: [] } }],
    [
      {
        kind: 'text',
        text: `Your surprise strike proves effective. Paired with flawless combat form, the beast is felled and you loop back around to see ${aeiMaName} digging around where it was sleeping.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"You were awesome in that fight {forename}! You haven't been slacking, clearly. Here I found this, it was coiled around it so I figured it was important. You can have it as thanks for joining me."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"If you see me around we can do this again, it's always a blast fighting back to back with you."`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The opening blow seems to have barely bothered the snake aside from angering it. It's berserk reprisal proves too much and ${aeiMaName} and you are forced to flee.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'angry',
        text: `"That damn snake! If it wasn't in that tight space we'd have beaten it for sure!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Now my mood sucks, I'm heading back to town. Take care {forename}, hopefully next time the odds aren't so unfair against us."`,
      },
    ],
  ),

  createCombatEvent(
    'zhuhuangFrolickingHerd',
    [luYuShanEastUpperPassName, luYuShanWestUpperPassName],
    [
      {
        kind: 'text',
        text: `Your journey through the woods results in you finding ${aeiMaName} poised in a tree.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'hushing',
        text: `"{forename}?? Hurry, get up here! And be quiet about it!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"I've been following this herd of ${zhuhuang.name} for a while, observing them. I never really thought of this before, but the way these beasts seem mindless and aggressive, but display cooperative work is so.... odd."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I haven't really learned anything though, they still either act docile in their own group, or attack anything that they see approaching. I think we should probably clear them out. If this herd gets any bigger, some poor cultivator will lose their life out here as well."`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Okay, lets split them up. Should make it easier to handle them."`,
      },
    ],
    [zhuhuang, zhuhuang, zhuhuang, zhuhuang],
    [
      {
        kind: 'text',
        text: `The beasts continue their enraged struggles all the way up to their demise. With the herd cleared, you meet back up with ${aeiMaName}.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"No fear, even at such a disadvantage... Ahhhh, I don't get it, whatever. I found this while corralling them towards a dead end, you can have it. I've been out here so long, your presence was a big break from it all, so take it as thanks."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'll be heading back, I've got some new insights to digest, thanks again {forename}."`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The herd slowly overwhelms you and ${aeiMaName}, and the two of you are forced to disengage and flee to safety.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"They are so peaceful alone, but outsiders set them off into such a fiercesome frenzy. Even we couldn't handle them in that state..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"It seems at the end of the day I just need to train some more, you as well {forename}! We should've had that in the bag. Next time we <i>won't</i> fail."`,
      },
    ],
  ),

  createCombatEvent(
    'yuHouDen',
    [luYuShanEastUpperPassName, luYuShanWestUpperPassName],
    [
      {
        kind: 'text',
        text: `You spot ${aeiMaName} just ahead sitting near the periphery of the pass.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Oh hey {forename}! It's good to see you!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Actually, since you're here, I have a favor to ask. There's a band of ${yuhou.name} nearby, and I've been wanting to dive in and clear them out. Want to join me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Great! This will be perfect for testing out some theories I've had recently!"`,
      },
    ],
    [yuhou, yuhou, yuhou, yuhou],
    [
      {
        kind: 'text',
        text: `Beast after beast is felled before the battlefield falls silent. You walk over to ${aeiMaName} who has just finished adjusting herself after battle.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"That was amazing {forename}! I gleaned a lot from that fight, so I need to head back and think on my next steps."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"I couldn't have taken them all without you, so here, take this as thanks!"`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'll see you around {forename}! We should do this again!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `"The coordination of the ${yuhou.name} prove seamless and you quickly lose ground. ${aeiMaName} and you are forced to escape under the continued mounting pressure.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"Damnit! Even together we couldn't handle them??"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I guess what I formulated doesn't work after all. I'm going to head back, think out a new path from scratch. Thanks for joining me {forename}."`,
      },
    ],
  ),

  createCombatEvent(
    'zhuhuangRegionOverlord',
    [luYuShanEastUpperPassName, luYuShanWestUpperPassName],
    [
      {
        kind: 'text',
        text: `You find ${aeiMaName} resting, just having finished applied bandage wrappings to her arm.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"Oh, {forename}, you caught me at a bad time..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"There's an Alpha ${zhuhuang.name} up ahead and I tried to take it out, but it got a good hit in. After that I had to run over to here to recover..."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"I didn't do so bad myself so it shouldn't be at it's peak state either, so with you here... maybe we try again?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Hah! Revenge comes so quick, let's take it our right away!"`,
      },
    ],
    [{ ...alpha(zhuhuang), spawnCondition: { hpMult: 0.88, buffs: [] } }],
    [
      {
        kind: 'text',
        text: `True to her word, the ${zhuhuang.name} could barely resist in it's weakened state and you easily fell the beast.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"See that you damn beast, I told you I'd be back!"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"Well, as satisfying as that was, I still lost first... I'm going to spend some time cultivating, only with more strength can I prevent this embarassment."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Take this by the way, as thanks. Without you I'd have had to recover and bitterly cultivate before coming back."`,
      },
      {
        kind: 'dropItem',
        items: eventViableShards,
        count: '1',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Take care {forename}, next time you see me I'll be stronger!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: `The beast was clearly wounded, but still prevails over ${aeiMaName} and you. You both flee to a safe place before catching your breath.`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'angry',
        text: `"<b><i>TWICE??</i></b> We couldn't even win together, what is that thing made of??"`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"I'm just... I'll head back first {forename}. I don't want to be out here anymore."`,
      },
      {
        kind: 'text',
        text: `${aeiMaName} walks off sulkly, clutching her injured arm.`,
      },
    ],
  ),
];
