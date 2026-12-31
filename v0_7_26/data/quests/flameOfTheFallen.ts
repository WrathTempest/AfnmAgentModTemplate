import { Quest } from '../../types/quest';
import { shiShu } from '../characters/shiShu';
import { shenHendaCityName, shenHendaLibraryName } from '../locations/locationNames';

import { fallenSoulflame } from '../items/flames/fallenSoulflame';
import { cage1 } from '../monsters/flameOfTheFallen/cage1';
import { cage2 } from '../monsters/flameOfTheFallen/cage2';
import { cage3 } from '../monsters/flameOfTheFallen/cage3';

export const flameOfTheFallenQuestProgress = 'flameOfTheFallenQuestProgress';

export const flameOfTheFallen: Quest = {
  name: 'Flame of the Fallen',
  description:
    'You have uncovered a blazing crafting flame locked within a metal cage, and protected with an ancient array. If you can open it, you may be able to claim it for yourself.',
  category: 'side',
  steps: [
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: 'Find an expert who can help you decode the sealing array.',
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: 'You find Shi Shu in the archives, surrounded by a stack of books. With deft movements, she sorts them into neat piles, muttering to herself under her breath. As you approach, she stops, adjusts her glasses, and looks up at you.',
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `"Welcome back, young {master/mistress}. Is there anything I can help you with?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I was wondering if you had any books on decoding ancient arrays."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'startled',
          text: `She raises her eyebrows. "Quite the ambitious project you have there. There are a few books that may help you, but they are complex and rather hard to read. The authors were... full of themselves, to say the least."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'stern',
          text: `"If you still want to continue, you can find them on the upper floor, in the section beside reading room V. I'll be here if you need any help."`,
        },
        {
          kind: 'text',
          text: 'Heading up to the indicated room, you pull out the tomes and begin to read. If anything, Shi Shu understated the dull and dry nature of the texts, useless tangents and outdated assertions breaking up the little useful information within. Yet, slowly, you make progress on decoding the array.',
        },
        {
          kind: 'text',
          text: 'The array is an ancient, outdated design, relying on brute force to deter any would-be thieves. It seems to consist of three layers, each with their own weaknesses. The first layer can be bypassed with an instantaneous application of force, shattering it before it can repair itself. Once through that, the second layer must be crushed in a surge before the array can drain the attackers power to uselessness. The final layer is the most dangerous, a building pulse of dangerous qi that must be withstood as the breaker forces their way through.',
        },
        {
          kind: 'text',
          text: 'All in all, a rather simple and understandable path to extracting the flame from within. Now all that is left is to break each layer in turn.',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Break the first layer of the array',
      completionCondition: `${flameOfTheFallenQuestProgress} >= 1`,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'You return to the library, taking one of the many research rooms that can be found with. You place the cage in the center of the room, and prepare yourself to break the first layer of the array.',
          },
          {
            kind: 'combat',
            enemies: [cage1],
            victory: [
              {
                kind: 'text',
                text: 'Finally, the first layer of the array shatters, the metal cage glowing with a faint light as the seal is broken.',
              },
              {
                kind: 'flag',
                flag: flameOfTheFallenQuestProgress,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'With a glow of elation lifting your spirits, you prepare yourself to attempt the next layer.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "Try as you might, you can't seem to break the array sealing the first layer of the cage. With a curse, you store the cage once more, vowing to try again once you have had time to ruminate on the problem.",
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Break the second layer of the array',
      completionCondition: `${flameOfTheFallenQuestProgress} >= 2`,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'You return to the library, taking one of the many research rooms that can be found with. You place the cage in the center of the room, and prepare yourself to break the second layer of the array.',
          },
          {
            kind: 'combat',
            enemies: [cage2],
            victory: [
              {
                kind: 'text',
                text: 'Finally, the second layer of the array shatters, the metal cage glowing with a faint light as the seal is broken.',
              },
              {
                kind: 'flag',
                flag: flameOfTheFallenQuestProgress,
                value: '2',
                global: true,
              },
              {
                kind: 'text',
                text: 'With a glow of elation lifting your spirits, you prepare yourself to attempt the final layer.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "Try as you might, you can't seem to break the array sealing the second layer of the cage. With a curse, you store the cage once more, vowing to try again once you have had time to ruminate on the problem.",
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Break the final layer of the array',
      completionCondition: `${flameOfTheFallenQuestProgress} >= 3`,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'You return to the library, taking one of the many research rooms that can be found with. You place the cage in the center of the room, and prepare yourself to break the final layer of the array.',
          },
          {
            kind: 'combat',
            enemies: [cage3],
            victory: [
              {
                kind: 'text',
                text: 'Finally, the final layer of the array shatters, the metal cage glowing with a faint light as the seal is broken, before falling away and revealing the glory of the flame within. It blazes as you seize it, and instinctively you know how to control it, how to manipulate it to produce the effects on crafts that you desire.',
              },
              {
                kind: 'flag',
                flag: flameOfTheFallenQuestProgress,
                value: '3',
                global: true,
              },
              {
                kind: 'addItem',
                item: {
                  name: fallenSoulflame.name,
                },
                amount: '1',
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'flameOfTheFallenCompleted',
              },
              {
                kind: 'text',
                text: 'With a glow of elation lifting your spirits, you leave the research room behind.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "Try as you might, you can't seem to break the array sealing the final layer of the cage. With a curse, you store the cage once more, vowing to try again once you have had time to ruminate on the problem.",
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
