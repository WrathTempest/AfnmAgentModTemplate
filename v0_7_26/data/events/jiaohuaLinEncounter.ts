import { GameEvent, TriggeredEvent } from '../../types';
import {
  jiaohuaLinKeyMonth,
  jiaohuaLinName,
  jiaohuaLinUnlocked,
} from '../characters/jiaohuaLin/jiaohuaLinFlags';
import { tombOfLuBuLinName } from '../locations/locationNames';
import { linKeyIV, linKeyV } from '../mysticalRegion/keys/linKey';
import { mysticalRegionProgress } from '../quests/questFlags';
import { tieOfFateIComplete } from '../quests/tieOfFate';

const jiaohuaLinEncounter: GameEvent = {
  location: tombOfLuBuLinName,
  recapMetric: `jiaohuaEncounters/${tombOfLuBuLinName}`,
  steps: [
    {
      kind: 'text',
      text: "As the otherworldly energies of the portal fade away behind you, a commotion just outside the tomb draws your attention. Stepping outside, you find a large crowd bustling about, a general air of excitement infusing the atmosphere. One word is on everyone's lips. 'Princess'.",
    },
    {
      kind: 'flag',
      flag: jiaohuaLinUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'Then the crowd parts, and a beautiful woman emerges. Her hair is a brilliant gold, swirling down her back in long curls. She is clothed in a dazzling outfit of the blue of the Heavenly Sword Sect, all woven with more gold so the whole ensemble seems to shimmer in the sunlight. But it is her eyes that capture your attention, glittering with a sharp intelligence and locked right on you.',
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'serious',
      text: `"It seems the disciple has emerged from {his/her} region." She says, her voice carrying easily over the crowd and firm with a self-assured authority. "Leave us, I have business with them."`,
    },
    {
      kind: 'text',
      text: 'Murmurs of protest rise from the surrounding crowd, fawning cultivators all but clinging to her sleeves. She pauses a moment, then raises a hand, and the crowd falls silent.',
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'stern' },
    {
      kind: 'text',
      text: 'Then she brings it down, and a blaze of sunlight erupts into life above her, sending the protesting cultivators flying back.',
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'stern',
      text: `"I will not ask again. Leave us." She repeats, all remnant of gentleness gone from her voice. This time the crowd scatters, leaving the pair of you alone. Turning back to you, a warm smile return to her face. "Greetings. I am Jiaohua Lin, of the Noble Lin and the Heavenly Sword."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What does a princess of the realm want with me?"`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Guarded, I see." She says, the warmth of her smile never wavering. "But I guess someone rising as fast as you would have to be. After all, I guess I did kind of waylay you here."`,
            },
          ],
        },
        {
          text: `"What does the Heavenly Sword Sect want with me?"`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `She shrugs. "Nothing, as far as I know. I'm here on business of my own. Your reputation, after all, precedes you."`,
            },
          ],
        },
        {
          text: 'Bow deeply',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"No, no need for that. I came here to seek you out, after all. I do apologise for the commotion, but I can rarely do anything without attracting a crowd." She brushes her hair back. "The curse of being a princess, I suppose."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      text: `"How are you enjoying the exploration of my ancestors inheritance?" She says, gesturing to the tomb behind you. "The rewards proving valuable?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"They are, thank you."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"I'm glad to hear it. The wealth coming from its depths has sure been a boon to the realm."`,
            },
          ],
        },
        {
          text: `"It's been a challenge."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"A challenge? I'm sure they have been. My ancestor never did things by halves. Still, the rewards are worth it, I'm sure."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'serious',
      text: `"Sorry, I'll stop beating around the bush. I came to meet you to ask for your help." She holds up a hand to gesture at all the tombs surrounding the central courtyard. "When we the Lin opened this place to the public beyond our family, we did so with the hope that through the efforts of the many we could uncover the secrets that lurk in its depths. But the truth is, we've barely scratched the surface."`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'pointing',
      text: `"Most who come here barely delve a few regions, collecting a few trinkets and leaving. But you, you've gone further than most. You've seen more than most. And I need someone like you to help me."`,
    },
    {
      kind: 'speech',
      condition: `${tieOfFateIComplete} == 1`,
      character: jiaohuaLinName,
      pose: 'thoughtful',
      text: `"I even hear that you have already explored the less-trodden edges of the inheritance." She says, her eyes piercing into you. "Courtesy of Tidao Feng, I believe. Do not worry, I have no intention of reprimanding you for such a thing, in fact that willingness to go beyond the norm is exactly what I need."`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'serious',
      text: `"I want to discover exactly what this inheritance my ancestor left really is. To that end, I have developed a number of very particular keys. I just need someone I can trust to help me explore them. Someone like you. What do you say, are you interested?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"This sounds suspicious. I'll pass."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `A frown creases her brow. "That's... disappointing. But I understand. I'll not press you further. If you do change your mind, I'll be around here regularly, so feel free to approach me."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Till the next time then, {forename}."`,
            },
          ],
        },
        {
          text: `"I'm interested."`,
          children: [
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Excellent!" She claps her hands together. "I knew you would be. In that case, here, one of the keys I mentioned."`,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'addItem',
                      item: {
                        name: linKeyV.name,
                      },
                      amount: '1',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'addItem',
                      item: {
                        name: linKeyIV.name,
                      },
                      amount: '1',
                    },
                  ],
                },
              ],
            },
            {
              kind: 'flag',
              flag: jiaohuaLinKeyMonth,
              value: 'month + 2',
              global: true,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"This key will allow you break the borders that constrain a region, and explore the depths beyond. Be warned, however, the guardians within those depths are corrupt and twisted, and will pose a serious challenge. But I have faith in you. At the furthest depth of each key you should be able to encounter an echo of the celestial emperor himself. If you break that echo, you should be able to gather fragments of the inheritance. Bring those to me and maybe we can figure out what it all means."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Good luck, {forename}. See you soon!"`,
            },
          ],
        },
      ],
    },
  ],
};

export const jiaohuaLinEncounterTrigger: TriggeredEvent = {
  event: jiaohuaLinEncounter,
  name: 'jiaohuaLinEncounterTrigger',
  trigger: `${mysticalRegionProgress} >= coreFormation && ${jiaohuaLinUnlocked} == 0`,
  locations: [tombOfLuBuLinName],
  screens: ['location'],
};
