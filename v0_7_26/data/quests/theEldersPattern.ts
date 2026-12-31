import { Quest } from '../../types';
import { flag } from '../../util/flag';
import { sixthElderName } from '../characters/characterNames';
import { sixthElderUnlocked } from '../characters/sixthElder';
import { eldersOfTheNinePattern } from '../items/pillarPatterns/eldersOfTheNinePattern';
import {
  heavenlySwordSectName,
  jadeSerpentSectName,
  sixthMountainName,
} from '../locations/locationNames';
import { reputationTierToReputation } from '../../types/stat';
import { eldersPatternComplete } from './questFlags';

const honouredReputation = reputationTierToReputation.honoured;

export const theEldersPattern: Quest = {
  name: "The Elder's Pattern",
  description:
    'The first elder has mentioned that the sect will provide a pillar schema to those the sect deems worthy.',
  category: 'main',
  steps: [
    {
      kind: 'event',

      hint: "Speak to the elder on the sixth mountain of the sect. She will decide if you are worthy of the sect's pillar schema.",
      event: {
        location: sixthMountainName,
        steps: [
          {
            kind: 'text',
            text: 'The steps of the sixth mountain wind up a steep cliff face, before finally ending in a courtyard surrounded by towering pagodas, each one inscribed with dozens of formations leaking golden light. At their center stands an old woman, leaning on a staff and tapping her foot, with an air of annoyance.',
          },
          {
            kind: 'speech',
            character: sixthElderName,
            pose: 'stern',
            text: `"And what do you think you are doing? This mountain is for elders, not disciples. Turn yourself around, and get back down those steps before I take this staff to your backside."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"The first elder sent me."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: sixthElderName,
            text: `"And why would that old codger do that?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"He says there is a pillar schema that the sect owns that would be of value to me."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: sixthElderName,
            pose: 'stern',
            text: `"Oh, does he now. What makes you think you are worthy of such a thing? Your strength? Bah, I have seen far stronger than you come up those steps, and I've turned them back. No, you need to prove your value to the <i>sect</i>."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"How do I do that?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${flag(jadeSerpentSectName)} >= ${honouredReputation} && ${flag(heavenlySwordSectName)} >= ${honouredReputation}`,
                children: [
                  {
                    kind: 'speech',
                    character: sixthElderName,
                    text: `"The schema is reserved for elders, and those who have... Higher responsibilities. The first of which is building alliances to protect the sect. There has been some grumblings from the <loc>Jade Serpent</loc> and the <loc>Heavenly Sword</loc>."`,
                  },
                  {
                    kind: 'speech',
                    character: sixthElderName,
                    pose: 'offering',
                    text: `"But I see I have been outpaced. The members of both sects already look most favourably on the Nine Mountains through you. Your standing with them is more than enough. Here, take the schema. You have earned it."`,
                  },
                  {
                    kind: 'flag',
                    flag: sixthElderUnlocked,
                    value: '1',
                    global: true,
                  },
                  {
                    kind: 'flag',
                    flag: eldersPatternComplete,
                    value: '1',
                    global: true,
                  },
                  {
                    kind: 'addItem',
                    item: {
                      name: eldersOfTheNinePattern.name,
                    },
                    amount: '1',
                  },
                  {
                    kind: 'speech',
                    character: sixthElderName,
                    text: `"That is a strong foundation on which to build, but I'm sure you can take it much further. It is the unique spin on a foundation that gives a cultivator their own path of cultivation. I'm sure you will not disappoint."`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: sixthElderName,
                    text: `"The schema is reserved for elders, and those who have... Higher responsibilities. The first of which is building alliances to protect the sect. There has been some grumblings from the <loc>Jade Serpent</loc> and the <loc>Heavenly Sword</loc>. If you want to prove your worth, go and make them see the value of the Nine Mountain Sect. Only once you have done so, will I consider giving you the schema."`,
                  },
                  {
                    kind: 'flag',
                    flag: sixthElderUnlocked,
                    value: '1',
                    global: true,
                  },
                  {
                    kind: 'speech',
                    character: sixthElderName,
                    pose: 'stern',
                    text: `"Now go, and I don't want to see you on this mountain again until you have proven your worth."`,
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'condition',
      completionCondition: `${flag(jadeSerpentSectName)} >= ${honouredReputation}`,
      hint: "Reach the rank of 'Honoured' with the Jade Serpent Sect.",
    },
    {
      kind: 'condition',
      completionCondition: `${flag(heavenlySwordSectName)} >= ${honouredReputation}`,
      hint: "Reach the rank of 'Honoured' with the Heavenly Sword Sect.",
    },
    {
      kind: 'speakToCharacter',
      character: sixthElderName,
      hint: 'Return to the elder on the sixth mountain and claim your reward.',
      completionCondition: eldersPatternComplete,
      event: [
        {
          kind: 'text',
          text: 'The steps of the sixth mountain wind up a steep cliff face, before finally ending in a courtyard surrounded by towering pagodas, each one inscribed with dozens of formations leaking golden light. At their center stands an old woman, leaning on a staff, looking at you intensely.',
        },
        {
          kind: 'speech',
          character: sixthElderName,
          pose: 'offering',
          text: `"So, returned victorious. I hear the members of those lesser sects look most favourably on you. Quite the honoured individual, aren't you. And that's enough. Service to the sect will be rewarded. Here."`,
        },
        {
          kind: 'addItem',
          item: {
            name: eldersOfTheNinePattern.name,
          },
          amount: '1',
        },
        {
          kind: 'speech',
          character: sixthElderName,
          text: `"That is a strong foundation on which to build, but I'm sure you can take it much further. It is the unique spin on a foundation that gives a cultivator their own path of cultivation. I'm sure you will not disappoint."`,
        },
        {
          kind: 'flag',
          flag: eldersPatternComplete,
          value: '1',
          global: true,
        },
      ],
    },
  ],
  rewards: [],
};
