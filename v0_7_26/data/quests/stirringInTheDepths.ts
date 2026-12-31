import { Quest } from '../../types/quest';
import { yufuChenName } from '../characters/characterNames';
import { trueBifangFlameFitful } from '../items/flames/trueBifangFlame';
import { burningCoreUnlocked } from '../flags/eventFlags';
import {
  bifangCraneCorpseName,
  burningCoreName,
  crystalShoreName,
} from '../locations/locationNames';
import { blazingBifangManifestation } from '../monsters/coreFormation/blazingBifangManifestation';
import { stokingTheFlame } from './stokingTheFlame';

export const stirringInTheDepths: Quest = {
  name: 'Stirring in the Depths',
  description:
    'Yufu Chen has asked you investigate a disturbance in the depths of the Feiteng Lake.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      completionCondition: burningCoreUnlocked,
      hint: 'Investigate the Bifang Crane Corpse.',
      event: {
        location: bifangCraneCorpseName,
        steps: [
          {
            kind: 'text',
            text: "The waters boil fiercer and fiercer as you swim deeper, until they're a constant roar that batters you in the face. But you have no attention to spare for that, all you can think about is one thing.",
          },
          {
            kind: 'text',
            text: 'It\'s really <i>really</i> hot.',
          },
          {
            kind: 'text',
            text: "It hurts even through the protections the Boiling Breath Pill have given you. Yet, mere pain is not going to be enough to stop you, you've fought through far far worse. You push on, and finally, you see it.",
          },
          {
            kind: 'text',
            text: 'The great blazing corpse of the Bifang Crane lies ahead of you, a colossal crater filled with flickering flame. Despite its name, nothing about it looks like a crane, or even any kind of once-living thing at all. To your eyes, it is nothing more than a mass of fire, surrounded by embers that twist and writhe in shuddering waves.',
          },
          {
            kind: 'text',
            text: "The flame, however, is different. It is swollen, bloated, and it pulses with a rhythm that accompanies the qi that flickers in the deep. There is something wrong, in there. And there's only one way to find out what.",
          },
          {
            kind: 'text',
            text: 'You swim closer, then suddenly a great lick of flame breaks off the mass and falls towards you, twisting and warping into a new shape, a horrifying amalgamation of tentacles and fire. It seems that once more, the Bifang Flame dislikes trespassers.',
          },
          {
            kind: 'combat',
            enemies: [blazingBifangManifestation],
            victory: [
              {
                kind: 'text',
                text: 'With a final shudder, the great burning monstrosity collapses into a burst of bubbles, before it is gone entirely. The flame seems to shrink back from you, the manifestation you just tore apart removing some of the unstable bloat it seemed to have built.',
              },
              {
                kind: 'text',
                text: 'Gritting your teeth, you swim forward and into the core of the corpse.',
              },
              {
                kind: 'flag',
                flag: burningCoreUnlocked,
                value: '1',
                global: true,
              },
              {
                kind: 'unlockLocation',
                location: burningCoreName,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The manifestation proves too much for you, and you are forced to flee. You will need to return when you are better prepared.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Investigate the Burning Core.',
      event: {
        location: burningCoreName,
        steps: [
          {
            kind: 'text',
            text: 'Swimming forward, you pass through the wall of fire and into the core of the corpse. The heat is intense, but just barely bearable. Then, you are through. Great bones rise all around the crater, the remains of a beast of truly titanic proportions. The bones are blackened, charred, and twisted, as if they were burned from the inside out. At their base is the sign of civilisation, a small altar constructed to channel and condense the chaotic qi that roils through this place into a central point.',
          },
          {
            kind: 'text',
            text: 'But it is what floats above that which makes you pause. A <shard>shard</shard> of... something indescribable floats at the very center of the corpse. Simply looking at it hurts your mind, as if it is something truly <i>other</i>. As you watch, a pulse of qi ripples out from something below the crater and through the water, before sinking into that <shard>shard</shard>. A moment later, a pulse of living flame twists itself into reality, oozing from the <shard>shard</shard> and falling away to join the blaze raging all around you.',
          },
          {
            kind: 'text',
            text: "Swimming forward, you try to observe the <shard>shard</shard> closer. Another pulse of qi ripples out, and once again a flame rips itself into reality. Looking around, you see what you didn't before. The blaze at the core of the corpse isn't a mere fire. It is alive. Living flame, a whole dancing colony of it, all spawned from this... <i>thing</i>. Spawned from qi.",
          },
          {
            kind: 'text',
            text: "Then an idea strikes you. You've already harnessed this flame once. What if you could do it again? And not with some pale offshoot at the very edge of the blaze, but taken from here, in the core?",
          },
          {
            kind: 'text',
            text: "Smiling, you reach out and touch the <shard>shard</shard>. In an instant, the qi is ripped from your meridians and dumped into this thing. Bubbles burst from your mouth as you let out a silent scream of pain, but you don't let go. You can't. You won't.",
          },
          {
            kind: 'qi',
            amount: '-qi',
          },
          {
            kind: 'text',
            text: 'Then, slowly, something new oozes out of that <i>other</i> place. A flame, living and hungry. Instantly, you slam your will upon it and make it yours, just as you have done with so many flames before. It resists for a moment, then it is yours.',
          },
          {
            kind: 'addItem',
            item: { name: trueBifangFlameFitful.name },
            amount: '1',
          },
          {
            kind: 'text',
            text: 'The flame flickers fitfully, but it is of no concern. Something that can be solved by stoking it with materials to bring it back to a blazing glory. Now, however, you must turn your attention to what you came here for.',
          },
          {
            kind: 'quest',
            quest: stokingTheFlame.name,
          },
          {
            kind: 'text',
            text: 'If the flame is swelling due to the flame oozing from this <shard>shard</shard>, then you must find a way to stop it. And if they are truly spawned by qi, then that surely is the solution to the problem. Swimming down to the crater bed, you examine the altar closer. The formations ringing it are complex, multi-layered and clearly designed to gather and shift qi.',
          },
          {
            kind: 'text',
            text: 'And there, you spot the problem. A small crack in the formation, a rent in the rock. It is small, but it is enough. And thankfully, an easy repair for someone such as you. You reach out, and rejoin the two sides of the formation, the rent parts fusing together in an instant as the formation reactivates.',
          },
          {
            kind: 'text',
            text: 'Instantly, the qi of the core drops. The altar before you lights with power, once again pumped full of the chaotic qi. The flame above you flickers, then begins to shrink. Not much, but enough. Enough to keep the fishers of the lake safe, anyway.',
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      hint: 'Return to Yufu Chen.',
      character: yufuChenName,
      event: [
        {
          kind: 'speech',
          character: yufuChenName,
          pose: 'smiling',
          text: 'Yufu Chen looks up as you approach, a smile on her face. "You have returned. And I can already sense you have been successful. What was the cause of the disturbance?"',
        },
        {
          kind: 'text',
          text: 'You explain the situation to her, and she nods along as you speak.',
        },
        {
          kind: 'speech',
          character: yufuChenName,
          pose: 'thoughtful',
          text: `"I must admit, it sounds a little beyond me. Living flame and indescribable shards? I'll let you sect folk deal with that. I'll stick to my fishing. Thank you, from the bottom of my heart. All the fishers owe you a debt of gratitude."`,
        },
        {
          kind: 'reputation',
          name: crystalShoreName,
          amount: '5',
        },
        {
          kind: 'speech',
          character: yufuChenName,
          pose: 'smiling',
          text: `"Good luck. I'll be watching your rise with great interest!"`,
        },
      ],
    },
  ],
  rewards: [],
};
