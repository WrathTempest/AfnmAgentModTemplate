import { EventStep } from '../../../types/event';
import { meiChenmaiName } from '../../characters/characterNames';
import { suspiciousMan } from '../../characters/suspiciousMan';
import { dropletCapacityEnchantmentMap } from '../../enchantment/condensationArt/dropletCapacity';
import { eternalImmolationArt } from '../../items/condensationArt/eternalImmolationArt';
import { enchantmentToItemName } from '../../items/enchantment/enchantments';
import { shenHendaCityStreetName } from '../../locations/locationNames';
import { meiChenmaiStudy } from '../../locations/qiCondensation/meiChenmaiStudy';
import { cloakOfShadows2 } from '../questFlags';

export const meiChenmaiMeetEvent: EventStep[] = [
  {
    kind: 'location',
    location: shenHendaCityStreetName,
  },
  {
    kind: 'text',
    text: 'You approach the Chenmai Auction in the dead of night, the bustle of the inner city fading away, to be replaced by quiet stillness. Just south of the imposing Auction itself stands a small building. That must be the location the note mentioned.',
  },
  {
    kind: 'text',
    text: 'Walking up to it, you knock on its door three times. After what feels like an eternity, the door creaks open slightly.',
  },
  {
    kind: 'speech',
    character: suspiciousMan.name,
    pose: 'smiling',
    text: `"What is it?" He asks in a gruff tone. You wordlessly hand him the note. He looks it over, then smiles. "Well well, right this way then."`,
  },
  {
    kind: 'location',
    location: meiChenmaiStudy.name,
  },
  {
    kind: 'text',
    text: 'He leads you into the building and to a lavish sitting room, gesturing for you to sit in one of the chairs.',
  },
  {
    kind: 'speech',
    character: suspiciousMan.name,
    text: `"The lady will see you in just a moment." With that, he walks out the room. You wait for a few minutes, and then the door opens once more, revealing an elegant woman that oozes power.`,
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    text: `"So, you are the disciple I've heard so much about. One of the fastest rises through the realms in centuries, and without the aid of a great house. Quite impressive." She says, sitting down daintily opposite you.`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Who are you?"`,
        children: [],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'smug',
    text: `"I am Mei Chenmai, but my identity is of no importance here. No, it is <i>you</i> who this meeting is about."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Me?"`,
        children: [],
      },
      {
        text: `"What do you mean?"`,
        children: [],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'thoughtful',
    text: `Mei Chenmai shakes her head, ignoring your question. "Are you happy with the state of the land? Content under the rule of the great houses? I hear you've already had a number of incidents with a scion of Gian."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Yes, I'm happy"`,
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'smug',
            text: `"A member of one of the most powerful sects in the land, blessed with natural talent and no small amount of luck. I can't blame you for taking pride in that. There are, however, many less fortunate than you."`,
          },
        ],
      },
      {
        text: `"It's bearable"`,
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            text: `"But it shouldn't be just <i>bearable</i>. It should be great, amazing, wondrous. And moreover, safe. That is the key."`,
          },
        ],
      },
      {
        text: `"No, I'm not happy"`,
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'smug',
            text: `"And how could you be, with the daily abuses you witness everyday? It's not just the noble families either, its this entire world."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'stern',
    text: `"Given your strength, I'm not sure if you've stopped to think about just how deadly this world we live in is. Outside the walls of a sect or a city, people live in constant fear of the attack of a spirit beast. Beasts which, for some unknown reason, have been steadily growing in number and variety over the eons."`,
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    text: `"The only defence against such a mortal threat is individual strength. Breaking through the realms. And yet, the resources and knowledge required to do so is jealously guarded by those with power. And the methods they <i>do</i> have are brutal. Your sect's approach of throwing its disciples into that hellhole of a mine it maintains is one such example."`,
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'stern',
    text: `"No, those with power should be sharing that power, not hoarding. Not kicking down anyone else trying to climb up the ladder to immortality behind them."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"What are you getting at?"`,
        children: [],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    pose: 'smiling',
    text: `Mei Chenmai smiles. "I want to ask you to join me in my fight. To shake the foundations that the power of the noble houses are built upon. By sharing their hoarded knowledge, we can give the common folk the strength to survive in this hostile world. And when the balance of power is no longer so overwhelmingly in the favour of the nobles, they will not be able to abuse that power as much as they currently do."`,
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    text: `"But, I'm not asking you to make a choice right now. Go out into the world, look at the plight of those around you. I'm sure you'll come to the right conclusion."`,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'realm >= coreFormation',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'smiling',
            text: `"Your current art can still grow. This enchantment will expand how many droplets it can hold, and its pattern is shaped for your current realm."`,
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'realm == soulAscension',
                children: [
                  {
                    kind: 'addItem',
                    item: {
                      name: enchantmentToItemName(dropletCapacityEnchantmentMap.soulAscension.resplendent),
                    },
                    amount: '1',
                  },
                ],
              },
              {
                condition: 'realm == innerGenesis',
                children: [
                  {
                    kind: 'addItem',
                    item: {
                      name: enchantmentToItemName(dropletCapacityEnchantmentMap.innerGenesis.resplendent),
                    },
                    amount: '1',
                  },
                ],
              },
              {
                condition: 'realm == worldShaping',
                children: [
                  {
                    kind: 'addItem',
                    item: {
                      name: enchantmentToItemName(dropletCapacityEnchantmentMap.worldShaping.resplendent),
                    },
                    amount: '1',
                  },
                ],
              },
              {
                condition: 'realm == lifeFlourishing',
                children: [
                  {
                    kind: 'addItem',
                    item: {
                      name: enchantmentToItemName(dropletCapacityEnchantmentMap.lifeFlourishing.resplendent),
                    },
                    amount: '1',
                  },
                ],
              },
              {
                condition: 'realm == pillarCreation',
                children: [
                  {
                    kind: 'addItem',
                    item: {
                      name: enchantmentToItemName(dropletCapacityEnchantmentMap.pillarCreation.resplendent),
                    },
                    amount: '1',
                  },
                ],
              },
              {
                condition: 'realm == coreFormation',
                children: [
                  {
                    kind: 'addItem',
                    item: {
                      name: enchantmentToItemName(dropletCapacityEnchantmentMap.coreFormation.resplendent),
                    },
                    amount: '1',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'offering',
            text: `"And to prove my words, I have a gift. Something that you may find of use at your current realm."`,
          },
          {
            kind: 'addItem',
            item: {
              name: eternalImmolationArt.name,
            },
            amount: '1',
          },
          {
            kind: 'speech',
            character: meiChenmaiName,
            pose: 'offering',
            text: `"That there is a Condensation Art that anyone can practise. No requirements for vast wealth or extreme qi gathering. An art that even the lowliest commoner can practise. Just imagine, an entire world of cultivators, able to destroy the spirit beasts before they can threaten anyone. A world of true peace."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: meiChenmaiName,
    text: `"Well, I will allow you to take your leave. I'm sure I've given you much to think about. I will be in touch."`,
  },
  {
    kind: 'flag',
    flag: cloakOfShadows2,
    value: '1',
    global: true,
  },
  {
    kind: 'location',
    location: shenHendaCityStreetName,
  },
  {
    kind: 'text',
    text: 'With that, the man who met you at the door enters, and guides you out of the building into the night of the city, your mind whirling.',
  },
  {
    kind: 'exit',
  },
];
