import { Quest } from '../../types/quest';
import { shiShu } from '../characters/shiShu';
import { legacyKeyRecipe } from '../items/recipes/misc/legacyKeyRecipe';
import { failedLegacyKey } from '../items/treasure/failedLegacyKey';
import { legacyKey } from '../items/trophies/legacyKey';
import { firstMountainName, shenHendaLibraryName } from '../locations/locationNames';
import { forgelordBook1Opened } from './questFlags';

export const legacyOfTheMasterQuestGiven = 'legacyOfTheMasterQuestGiven';
export const legacyOfTheMasterQuestCompleted = 'legacyOfTheMasterQuestCompleted';

export const legacyOfTheMaster: Quest = {
  name: 'Legacy of the Master',
  description:
    'Forgelord left a trial in his workshop for any who wished to prove their mastery of the crafting arts.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Enter the workshop and attempt the trial.',
      completionCondition: legacyOfTheMasterQuestCompleted,
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
            text: "You find yourself standing before the ancient door at the heart of Forgelord's workshop. Taking a deep breath, you push it open and step within. Beyond lies a simple room, with a single table in the center. On the table is a single piece of paper, with a single word written upon it: <i>'Create.'</i> At the far side of the room stands another door, locked by a great and intricate mechanism. The trial is instantly clear to you. To craft a key to open the lock. Gathering your tools, you set to work.",
          },
          {
            kind: 'crafting',
            recipe: legacyKeyRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 3,
            failed: [
              {
                kind: 'text',
                text: 'As you work, the result of the recipe seems further and further away. The materials just will not fuse in the way you need them too, and eventually all you are left with is a pile of scrap. Evidently, you still need to work on your skills to be able to claim this legacy.',
              },
            ],
            basic: [
              {
                kind: 'addItem',
                item: {
                  name: failedLegacyKey.name,
                },
                amount: '1',
              },
              {
                kind: 'text',
                text: 'Eventually, the key fuses together in your hands. Lifting it up with a sense of pride, you walk over to the door and insert it into the lock. Yet, the key does not turn. Something about it is flawed, failing to resonate with the qi set into the intricate mechanism. Deflated, you remove the key and place it into your spatial ring. Evidently, you still need to work on your skills to be able to claim this legacy.',
              },
            ],
            perfect: [
              {
                kind: 'addItem',
                item: {
                  name: legacyKey.name,
                },
                amount: '1',
              },
              {
                kind: 'text',
                text: 'Eventually, the key fuses together in your hands. Lifting it up with a sense of pride, you walk over to the door and insert it into the lock. Then, with a satisfying <i>kathunk</i>, the door swings open.',
              },
              {
                kind: 'text',
                text: 'What awaits you beyond is oddly disappointing. A small chamber filled with a number of books in neatly stacked piles, alongside a small desk and a chair. Grabbing the closest tome, you sit yourself down and begin to read.',
              },
              {
                kind: 'text',
                text: "Quickly, you realise this room contains a treasure far beyond material goods. The first tome details Forgelord's experiments with his first artefacts, about the nature of balancing a power source with an animating array. The second contains his musings on the tradeoff between the utilisation of control versus pure intensity in producing an item. His third details techniques on managing the unique conditions that arise during a craft. With each tome, you feel your knowledge of the crafting arts expand, and you voraciously read through one after the other after the other.",
              },
              {
                kind: 'craftSkill',
                amount: '5',
                realm: 'soulAscension',
                realmProgress: 'Late',
              },
              {
                kind: 'flag',
                flag: legacyOfTheMasterQuestCompleted,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'Then, finally, there is but a single tome left. This one is different from the others, bound in a deep red leather with gold leafing on the cover. The title is simple: <i>Life</i>. Yet, when you go to open it, you find you cannot. An array has been inscribed upon it, and no matter how hard you try, you cannot break it. With a sigh, you place it into your spatial ring and stand. Maybe someday you will find someone to help you break it.',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      hint: 'Find a librarian who can help you break the array on the final tome.',
      character: shiShu.name,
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
              text: `"I found this book, and I was hoping you could help me open it."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'examining',
          text: `"Can I see it?" Shi Shu asks, holding out her hand.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Give her the book`,
              children: [],
            },
          ],
        },
        { kind: 'pose', character: shiShu.name, pose: 'thoughtful' },
        {
          kind: 'text',
          text: 'She places it on the table before her and inspects it closely. After a moment, she nods to herself and pulls out a small piece of paper. With a few quick movements, she inscribes an array upon it and places it upon the book. The array glows for a moment, then fades away, and as it does a frown creases her brow.',
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'stern',
          text: `"This is some powerful work." She says, tapping a finger on the book's red leather cover. "It will take me some time to break it, but I will do it. Just leave it with me."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"How long will it take?"`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'thoughtful',
                  text: `"A few months, at least. This is not something I can do quickly, but I will not rest until it is done, I promise you that."`,
                },
              ],
            },
            {
              text: `"Thank you, Shi Shu."`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'smiling',
                  text: `"You are more than welcome. A librarian's job is to help those who seek knowledge, after all. Come back in a few months, I should have it done by then."`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'wait',
      hint: 'Wait for Shi Shu to break the array.',
      months: 4,
    },
    {
      kind: 'speakToCharacter',
      hint: 'Return to Shi Shu to find out how her work has progressed.',
      character: shiShu.name,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `"Ah! You have returned at the perfect time, young {master/mistress}!" Shi Shu exclaims as you enter the archives, waving you over. "My work is complete, the book is open. And, dare I say, it is a most fascinating read."`,
        },
        {
          kind: 'flag',
          flag: forgelordBook1Opened,
          value: '1',
          global: true,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'legacyOfTheMasterComplete',
        },
        {
          kind: 'speech',
          character: shiShu.name,
          text: `"I've placed it on a bookshelf for you, at the back of the archives. Feel free to read it whenever you wish."`,
        },
      ],
    },
  ],
  rewards: [],
};
