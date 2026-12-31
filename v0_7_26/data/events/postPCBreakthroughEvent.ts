import { GameEvent, TriggeredEvent } from '../../types';
import { firstElderName } from '../characters/firstElder';
import { nineMountainSectName } from '../locations/locationNames';
import { theEldersPattern } from '../quests/theEldersPattern';

// Basic framing of PC - sources, abosbers
// Sources of shards - fallen stars, heavenly sword sect, jade serpent sect
// if youre determined, go talk to sixth elder

const postPCBreakthroughEvent: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: `As you leave the cultivation chamber, you find the first elder, pacing slowly across the stone of the steps. As he spots you, he pauses, and gestures you forward.`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'smiling',
      text: `"So, you pushed on to <rlm>Pillar Creation</rlm>. I knew you had the drive to rise to this height. Few have such ambition, and even fewer the skill to match it. I am proud of you, disciple."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Thank you, elder."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `"Once again, it falls to me to impart what I know of the path that lies before you. Though it is reaching the limits of my knowledge, I have some advice that may be of worth."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'stern',
      text: `He raises a hand, a frown adding even more wrinkles to his face. "But I want to first warn you. Proceeding forth will be fraught with danger. Though the barrier to reaching the sixth realm is more a question of resources, it is what lies beyond where the real danger lies. I have lost count of how many I have seen push beyond the creation of their pillars, yet each and every one has eventually vanished. In my time, I know of only two who have evaded such a fate, and both have reshaped the world more than I could have imagined."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'thoughtful',
      text: `"Now I know that this warning will do little to deter you. I can see it in your eyes. You are not the sort to stagnate in any realm. You will push on, for better or for worse. I just wanted to warn you, so that you may be prepared for what lies ahead."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'thoughtful',
      text: `"With that set aside, I'm sure you are eager to know what this realm entails. The creation of your pillar, as the name implies, is your goal. You have formed a seed of something more in your soul, a foundation of compressed qi and unlimited potential. But it must be nurtured, expanded, and stabilised."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `numCompressions <=14`,
          children: [
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'offering',
              text: `"It isn't much, but I hope this helps."`,
            },
            {
              kind: 'text',
              text: `The ${firstElderName} hobbles to his feet and places both his hands over your dantian. The frazzled hairs of the short elder poke and scratch your face, distracting you from his actions when a searing heat suddenly enters your inner world.`,
            },
            {
              kind: 'increasePillarSlots',
              amount: `1`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'weary',
              text: `The first elder shakily sits again before speaking. "My maker had some peculiar abilities and after centuries I've managed to mimick a fraction of them... Now, I'm sure you're curious about what the rest of <rlm>Pillar Creation</rlm> holds for you."`,
            },
          ],
        },
        {
          condition: `numCompressions >= 21`,
          children: [
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'smiling',
              text: `"Your commitment to your foundations is impressive. I really wore myself out for this, but this should help in your upcoming breakthrough."`,
            },
            {
              kind: 'text',
              text: `The ${firstElderName} hobbles to his feet and places both his hands over your dantian. The frazzled hairs of the short elder poke and scratch your face, distracting you from his actions when a searing heat suddenly enters your inner world.`,
            },
            {
              kind: 'increasePillarSlots',
              amount: `3`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'weary',
              text: `The first elder shakily sits again before speaking. "My maker had some peculiar abilities and after centuries I've managed to mimick a fraction of them... Now, I'm sure you're curious about what the rest of <rlm>Pillar Creation</rlm> holds for you."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `"You will need to find small slivers of reality. Pillar shards, that hold a touch of the firmament within them. Just enough, that they can be taken by those with a prepared pillar and used to form a new reality within."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'pointing',
      text: `"There are numerous places in our world where such shards may be found. Places touched by the firmament. Those are where you will need to seek out the shards you require. The first, and easiest for you to access, are <loc>Fallen Stars</loc>. These incursions into our world are deadly, but also a treasure for those brave enough to combat their dangers."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'thoughtful',
      text: `"The other sects also hold secrets that may prove valuable. The Jade Serpent in the east control access to a mine what has an almost inexhaustible supply of shards, though accessing it is challenging. They do however sell access to the shards in the <loc>Celestial Jade Pavilion</loc> of the <loc>Shen Tian Court</loc>, for those willing to gamble on their luck."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `"If you travel to the far north, the <loc>Heavenly Sword Sect</loc> also controls access to an ancient region that they use to empower their own disciples, and those they consider friends. Though do beware, such expeditions require great lengths of time and are fraught with danger."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'serious',
      text: `"However, with all that said, the act of building a pillar is complex. The sect has a number of patterns that it is willing to give to those it deems worthy of elevating. You, I am sure, are more than qualified. Go to the <loc>Sixth Mountain</loc> and speak with the elder there. She will decide."`,
    },
    {
      kind: 'quest',
      quest: theEldersPattern.name,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'smiling',
      text: `"I wish you luck, {forename}. I am sure that you will be able to rise to the heights of the firmament, and beyond."`,
    },
  ],
};

export const postPCBreakthroughTriggeredEvent: TriggeredEvent = {
  event: postPCBreakthroughEvent,
  name: 'postPCBreakthroughEvent',
  trigger: 'realm == pillarCreation',
  screens: ['location'],
  locations: [nineMountainSectName],
};
