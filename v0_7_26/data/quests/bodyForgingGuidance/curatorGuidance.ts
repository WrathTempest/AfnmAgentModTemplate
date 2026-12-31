import { tr } from '../../../util/translation';
import { Quest } from '../../../types';
import { curatorName } from '../../characters/characterNames';
import { curatorUnlocked } from '../../characters/curator';
import { firstElderName } from '../../characters/firstElder';
import { genericFemaleCultivator2 } from '../../characters/genericFemaleCultivator';
import { curatorForgingGuidanceUnlocked } from '../../flags/unlockFlags';
import { dantianInfusion } from '../../items/breakthrough/bodyForging';
import {
  crystalShoreName,
  feitengLakeName,
  nineMountainSectName,
} from '../../locations/locationNames';
import { curatorAssisted } from '../questFlags';

export const curatorGuidance: Quest = {
  name: 'Overseer of the Vault',
  description: tr(
    'The {char_firstElder} has tasked you with introducing yourself to the {char_curator} and receiving his guidance for your breakthrough.',
    { char_firstElder: firstElderName, char_curator: tr(curatorName, {}, 'character') },
  ),
  category: 'breakthrough',
  steps: [
    {
      kind: 'condition',
      completionCondition: `${curatorUnlocked} == 1`,
      hint: `Attend the resource distribution at the sect on the sixth month of any year.`,
    },
    {
      kind: 'condition',
      completionCondition: `${curatorForgingGuidanceUnlocked} == 1`,
      hint: tr('Speak to the {char_curator} for advice on your breakthrough.', {
        char_curator: tr(curatorName, {}, 'character'),
      }),
    },
    {
      kind: 'event',
      hint: tr("Head to the {loc_crystalShore} and receive the {char_curator}'s package", {
        loc_crystalShore: crystalShoreName,
        char_curator: tr(curatorName, {}, 'character'),
      }),
      event: {
        location: crystalShoreName,
        steps: [
          {
            kind: 'text',
            text: tr(
              "You walk across the sandy shore of the {loc_feitengLake} and arrive outside of a modest building. A placard is hanging above the door that reads 'Crystal Arrangements'. As you enter, you are greeted by a woman behind a desk.",
              { loc_feitengLake: feitengLakeName },
            ),
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            pose: 'smiling',
            nameOverride: `Shopkeeper`,
            text: `"Welcome! Are you here to place an order?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: tr(`"Pickup for the Nine Mountain's {char_curator}"`, {
                  char_curator: tr(curatorName, {}, 'character'),
                }),
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            nameOverride: `Shopkeeper`,
            text: `"Ahhh... That one! One moment, please," the woman says excitedly, before heading into a room behind her.`,
          },
          {
            kind: 'clearCharacter',
          },
          {
            kind: 'text',
            text: `As she rummages around so you take the time to inspect the store. Plastered on all the walls are painted images of vases, flowers, windows, and more. All of which are made of the same shimmering crystalline looking material. Each image additionally shows a happy couple exchanging their merchandise.`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            pose: 'offering',
            nameOverride: `Shopkeeper`,
            text: `The woman returns holding a large box, almost as big as her torso. "Here it is. Be careful, it is fragile!" She places it lightly before continuing. "I'm envious, this was one of the largest orders we've ever gotten. I hope I find a partner who cares about me this much."`,
          },
          {
            kind: 'text',
            text: tr(
              'With care, you quickly store the box in your ring and thank the woman before turning and leaving. The {char_curator} is surely waiting for this delivery with your reward.',
              { char_curator: tr(curatorName, {}, 'character') },
            ),
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: tr("Return to the {loc_nineMountainSect} and deliver the {char_curator}'s package.", {
        loc_nineMountainSect: nineMountainSectName,
        char_curator: tr(curatorName, {}, 'character'),
      }),
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: tr(
              'You return to the sect and find the {char_curator} reading from a logbook before he looks up and notices you. As he does he jumps out of his chair and swiftly walks over to you.',
              { char_curator: tr(curatorName, {}, 'character') },
            ),
          },
          {
            kind: 'speech',
            character: curatorName,
            text: `"Do you have it?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"The 'Lovers Crystalline Vow', you mean?"`,
                children: [
                  {
                    kind: 'speech',
                    character: curatorName,
                    pose: 'startled',
                    text: tr(
                      `The {char_curator} jumps before covering your mouth while speaking in a fierce whisper. "What nonsense are you spouting, just hand it over!"`,
                      { char_curator: tr(curatorName, {}, 'character') },
                    ),
                  },
                ],
              },
              {
                text: `"Yes, Curator"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: curatorName,
            pose: 'smiling',
            text: `"Yes, this is it, perfect, perfect... You have done me a great favor. As promised, here is what you came for."`,
          },
          {
            kind: 'addItem',
            item: dantianInfusion,
            amount: '1',
          },
          {
            kind: 'flag',
            flag: curatorAssisted,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: curatorName,
            text: `"If you set that within your dantian as you undergo your body forging, you will be reborn with an unmatched dantian. The pearl itself isn't particularly rare, but in this part of Linghe you can only really acquire it from a traveling merchant named <name>Hufu Shan</name>. He generally only stocks talismans, but he and I are acquainted so he normally keeps a few on him for me. To... incentivise diligent disciples."`,
          },
          {
            kind: 'speech',
            character: curatorName,
            pose: 'serious',
            text: `"If you lose that one, you'll have to find him for another. Just give him my name, I'm sure he will be happy to bring out his secret stock. Now, I have... business to attend to. Thank you for your help."`,
          },
        ],
      },
    },
  ],
  failureCondition: `realm > 1`,
  rewards: [],
};
