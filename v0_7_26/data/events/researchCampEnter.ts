import { GameEvent, TriggeredEvent } from '../../types/event';
import { diaoShuName } from '../characters/characterNames';
import { shiShuUnlocked } from '../characters/shiShu';
import { researchCampName } from '../locations/locationNames';
import { ancientIndustry } from '../quests/northernWastes/ancientIndustry';
import { echoesOfDarkness } from '../quests/northernWastes/echoesOfDarkness';
import { theFirmamentsEnigma } from '../quests/northernWastes/theFirmamentsEnigma';
import { threadsOfRevelation } from '../quests/northernWastes/threadsOfRevelation';

const researchCampEnterEvent: GameEvent = {
  location: researchCampName,
  steps: [
    {
      kind: 'text',
      text: 'As you enter the camp, the sound of laughter and merriment overcome you, a welcome reprieve from the constant howling wind throughout the waste. You walk up to the edge of the oasis, basking in the warmth of the sun and the gentle rustling of the trees.',
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"Hey there, stranger. Or is it {fullname}?" A voice says from behind you. You turn to see a woman, dressed in airy clothing and with eyes that sparkle like the water in the pool.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"How do you know my name?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: shiShuUnlocked,
          children: [
            {
              kind: 'speech',
              character: diaoShuName,
              text: `"You match the description in a letter my sister sent me. A promising up-and-comer, she said. Heading into the Wastes before too long, she said. And here you are. I'm Diao Shu, by the way. Welcome to my camp. So, in your own words, what brings you to this desolate place?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: diaoShuName,
              text: `"Word travels, even out here. Traders come up from Shen Henda with more gossip than goods, and lately a few of them have carried your name. A promising up-and-comer, headed into the Wastes. And here you are. I'm Diao Shu, by the way. Welcome to my camp. So, in your own words, what brings you to this desolate place?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Just exploring"`,
          children: [],
        },
        {
          text: `"Looking for power"`,
          children: [],
        },
        {
          text: `"Treasure hunting"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'laughing',
      text: `"Ha! Well, you've come to the right place for that. The Northern Wastes are full of secrets, and I reckon we've only scratched the surface. Say, I wouldn't be able to interest you in a bit of work, would I? I hear you're the curious sort."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What kind of work?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"Oh, nothing too dangerous, I promise. Just a bit of exploration, a bit of research. I'm always on the lookout for new discoveries, and I could use a hand. So much to learn, so little time, you know? I've heard whispers of four ruins I'd like to investigate, but I can't be in four places at once. What do you say? Interested in a bit of adventure?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm in"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'laughing',
      text: `"Excellent! I knew you were the adventurous type. The first ruin is to the north, and the others are to the east."`,
    },
    {
      kind: 'quest',
      quest: threadsOfRevelation.name,
    },
    {
      kind: 'quest',
      quest: echoesOfDarkness.name,
    },
    {
      kind: 'quest',
      quest: theFirmamentsEnigma.name,
    },
    {
      kind: 'quest',
      quest: ancientIndustry.name,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'researchCampEntered',
    },
    {
      kind: 'speech',
      character: diaoShuName,
      text: `"Take a look inside, see if there's anything worth investigating further. Most of the ruins in the wastes have been picked over already, but every now and again we stumble on something of value. I'll be here when you get back."`,
    },
  ],
};

export const researchCampEnterEventTrigger: TriggeredEvent = {
  event: researchCampEnterEvent,
  name: 'researchCampEnterEvent',
  trigger: '1',
  locations: [researchCampName],
  screens: ['location'],
};
