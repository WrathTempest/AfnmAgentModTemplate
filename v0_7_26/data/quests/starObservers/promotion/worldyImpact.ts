import { Quest } from '../../../../types';
import { astronomerJiaName } from '../../../characters/characterNames';
import { moHaolangMet, moHaolangName } from '../../../characters/moHaolang/moHaolangFlags';
import { observerReceptionist } from '../../../characters/observerReceptionist';
import { observerRecipes } from '../../../flags/guildFlags';
import {
  fallingStarObservatoryName,
  scenicTavernName,
  starObserversName,
} from '../../../locations/locationNames';

export const worldyImpact: Quest = {
  name: 'Worldy Impact', // Preserve the saved quest identifier.
  displayName: 'Worldly Impact',
  description:
    'Astronomer Jia has asked you to meet with him privately. He wants to introduce you to someone.',
  category: 'guild',
  guild: starObserversName,
  steps: [
    {
      kind: 'event',
      hint: `Astronomer Jia has requested you meet him, so he can introduce you to a unique individual.`,
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: `"Excellent, right this way. Don't be shocked, this will be an experience unlike any other you've had, I'm certain of it. He is not easily offended, but I'd like to keep any source of insult to a minimum."`,
          },
          {
            kind: 'clearCharacter',
          },
          {
            kind: 'location',
            location: scenicTavernName,
          },
          {
            kind: 'text',
            text: `As you enter an upscale tavern, ${astronomerJiaName} leads you upstairs to a private dinner room. Upon entering you are shocked to see a half-beast, half-man sitting at the table waiting.`,
          },
          {
            kind: 'setMultiCharacter',
            left: [astronomerJiaName],
            right: [moHaolangName],
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'stern',
            text: `"Correct your expression {forename}. This is the man I wish to introduce you to."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            text: `"I expect these types of reactions, ${astronomerJiaName}. Though, I wish you'd have explained, could've saved some of my time."`,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'bowing',
            text: `"My apologies, I was in a rush to bring someone who met your requirements, and got ahead of myself."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            text: `"Ah, forget it, I can tell you're a straightforward person, that's why I'm working with you. As for this... {forename} you said?"`,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: `"Yes, that is correct. {He/She} has provided much aid, and I believe they will be willing to assist now as well."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            text: `"Yeah, we'll see. Don't just stand there {forename}, get in here and sit down. ${astronomerJiaName}, prep some tea quickly."`,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'worried',
            text: `With a slightly forced smile, Astronomer Jia says, "Yes, of course, I'll get right to it."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'smiling',
            text: `"Young {forename}, let's get you up to speed. As you've clearly demonstrated, I'm <i>slightly</i> different from you or ${astronomerJiaName} here."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            text: `"I'm a refugee. I have been here for some time, long enough that I have a general idea of the state of your world. As for why I'm here, the world I come from faced annihilation. I am presumably the only survivor. Through unbelievable luck, or perhaps fate, I traveled beyond the bounds of my world in an attempt to flee, and somehow survived long enough to arrive here."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'stern',
            text: `"Don't bother wondering about the cause, it's beyond you, and I won't spout endlessly about the details. All you need to know is my world was not the first to meet that fate, and the signs appearing in your world are clear it's to be next."`,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: `${astronomerJiaName} returns with a plate of teacups and a kettle, before saying, "Hearing of the other worlds was fascinating, and it immediately made me think of the tales of Progenitor Gian. Legends say she traveled outside the bounds of this world, trying to find anything that could match her. I wonder if she ever found other worlds like Senior ${moHaolangName}'s..."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            text: `"Its just as crazy to me hearing about that. It was multiple lifetimes of luck just for me to survive landing in this world from mine, it sounds impossible that someone would leave a world willingly."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'thoughtful',
            text: `"However, that does lend to that fact that there are probably more worlds than just yours or mine. Whatever is directing the destruction is likely working non-stop against all of them. You've got some luck though, as you have these freakishly powerful fellas preventing this future, and have setup defenses around your world."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'stern',
            text: `"It's clear they knew of what's going on, and are likely why this world has lasted so long. Because of them I can redeem my shameful past. Back then I fled in fear, but I won't this time. That's why I need someone. I'll finish what was started and attempt to stave off the destruction of this world myself."`,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: `"When I heard of Senior Haolang's past, and his goals, I knew I must be a part of them. Our guild has long since documented the fallen stars within the region controlled by the sect. I've long wondered why they appear, and the impact they have. As it turns out, its one of the many ways the worlds are assaulted from beyond. Looking for a foothold into this world."`,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'worried',
            text: `"Initially, I too was just working for the sect, for favour, and for my own resources. But I've seen enough devastation from these stars, and year over year they are getting worse. If assisting Senior Haolang can help reduce, or perhaps even stop them, I will do all that I can. Perhaps this will ruin the sect's goals, or resource acquisition. But this is a price I will selfishly pay, even at risk of punishment."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Why am I here, then?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: `"Ah, right. Senior Haolang requested of me someone who he can direct to specific points of interest, in an attempt to repair certain portions of this world's defenses. However, many of these locations are within spaces that he cannot enter. One such example is the mystical regions controlled by the <name>Lin</name> family."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'weary',
            text: `"I can sense them but I'm powerless to enter. Those past cultivators are so monstrous even <i>I</i> can't bypass their designs. So in the future, just speak to me and I will direct you to those locations, fixing them one at a time."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            text: `"Now, I've wasted a lot of time. I must get back to dismantling fallen stars. The sooner they're wiped out, the less of their energy seeps into this world. Plus, I'll save a few more lives as well. Farewell."`,
          },
          {
            kind: 'setCharacter',
            character: astronomerJiaName,
          },
          {
            kind: 'flag',
            flag: moHaolangMet,
            global: true,
            value: '1',
          },
          {
            kind: 'text',
            text: `As ${moHaolangName} leaves, ${astronomerJiaName} rises and walks to your side.`,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'worried',
            text: `"I apologize for dumping this responsibility on you so suddenly {forename}. But know both ${moHaolangName} and I will not be frugal with rewards for your assistance. Now I also must be going. Oh, and I almost forgot, head back to the ${starObserversName} headquarters. By now ${observerReceptionist.name} should have all that is needed for your promotion, so congratulations. Farewell, and thank you {forename}."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Return to the Star Observers at the Falling Star Observatory.',
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'worried',
            text: `"I hope all went well? Despite Astronomer Jia being a mighty <name>Core Formation</name> cultivator, he still acts quite impulsive and willful."`,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'weary',
            text: `Sighing heavily, she continues. "Well, part of that is his desire to help the people around him, so I can't truly be mad at him. Regardless, in the time since your departure, I finalized your records. As of now, you are officially one of our '<name>Stellar Collectors</name>'."`,
          },
          {
            kind: 'advanceGuildRank',
            guild: starObserversName,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            text: `"As a reminder, each rank up grants you further privileges within our shops. Additionally, we also grant you a visit to our recipe hall, so do make sure you enter in your free time."`,
          },
          {
            kind: 'flag',
            flag: observerRecipes,
            value: `${observerRecipes} + 1`,
            global: true,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'bowing',
            text: `"We appreciate the assistance you've rendered {forename}, and look forward to our continued cooperation going forward."`,
          },
        ],
      },
    },
  ],
  rewards: [],
};
