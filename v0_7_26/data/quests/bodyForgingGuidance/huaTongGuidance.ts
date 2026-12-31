import { tr } from '../../../util/translation';
import { Quest } from '../../../types';
import { huaTongName } from '../../characters/characterNames';
import { firstElderName } from '../../characters/firstElder';
import { tongForgingGuidanceUnlocked } from '../../flags/unlockFlags';
import { insightInfusion } from '../../items/breakthrough/bodyForging';
import { herbGardenName } from '../../locations/locationNames';
import { herbSapling } from '../../monsters/bodyForging/herbSapling';
import { guidanceHerbsDelivered } from '../questFlags';

export const huaTongGuidance: Quest = {
  name: 'Scent of Herbs',
  description: tr(
    'The {char_firstElder} has advised you speak to the Seventh Elder, {char_huaTong}, for guidance on your breakthrough.',
    { char_firstElder: firstElderName, char_huaTong: huaTongName },
  ),
  category: 'breakthrough',
  steps: [
    {
      kind: 'condition',
      completionCondition: `${tongForgingGuidanceUnlocked} == 1`,
      hint: tr('Head to the {loc_herbGarden} and introduce yourself to the Seventh Elder.', {
        loc_herbGarden: herbGardenName,
      }),
    },
    {
      kind: 'event',
      hint: tr(
        "Defeat all <num>9</num> of {char_huaTong}'s herb saplings in one horde battle at the {loc_herbGarden}.",
        { char_huaTong: huaTongName, loc_herbGarden: herbGardenName },
      ),
      event: {
        location: herbGardenName,
        steps: [
          {
            kind: 'text',
            text: 'You find nine squat plant creatures gathered on the garden path. Golden buds sit against their leafy chests, and their root feet scrape the dirt as they turn towards you.',
          },
          {
            kind: 'speech',
            character: huaTongName,
            text: `Hua Tong waves you towards the open stretch of path. "The world is not a gentle place, and I am sure that learning this will help them to mature. Please, do not hold back, and show them what real strength looks like. Ready?"`,
          },
          {
            kind: 'choice',
            choices: [
              { text: `"Ready."`, children: [] },
              {
                text: `"I need more time to prepare."`,
                children: [
                  {
                    kind: 'speech',
                    character: huaTongName,
                    pose: 'smiling',
                    text: `"Take your time, sapling. Come back when you are ready."`,
                  },
                  { kind: 'exit', preventQuestStepCompletion: true },
                ],
              },
            ],
          },
          {
            kind: 'combat',
            enemies: [herbSapling],
            numEnemies: 9,
            isSpar: true,
            soloOnly: true,
            victory: [
              {
                kind: 'text',
                text: 'The last sapling topples onto its leafy back. Hua Tong lifts it by one root and sets it upright beside the others, then beckons you over.',
              },
              {
                kind: 'speech',
                character: huaTongName,
                pose: 'smiling',
                text: `"All nine. Good. They will have something to practise besides waving their leaves at me." Hua Tong holds the parcel out to you. "You have earned this."`,
              },
              {
                kind: 'text',
                text: 'Inside the wrapping, you find a bottle of dark liquid. Pinpricks of light flicker within it, bright enough to make you squint.',
              },
              {
                kind: 'speech',
                character: huaTongName,
                text: tr(
                  `"This is <itm>{itm_infusion}</itm>. It is a byproduct of a rather wasteful herb garden layout, so it is tedious to come by. If you need more, seek out the markets here. I'll ensure there are a couple available every now and then."`,
                  { itm_infusion: insightInfusion.name },
                ),
              },
              {
                kind: 'flag',
                flag: guidanceHerbsDelivered,
                value: '1',
                global: true,
              },
              {
                kind: 'addItem',
                item: { ...insightInfusion },
                amount: '1',
              },
            ],
            defeat: [
              {
                kind: 'speech',
                character: huaTongName,
                text: `Hua Tong lifts a hand, and the saplings draw back from you. "Enough. Rest, sapling. We can try again when you have recovered."`,
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
  ],
  failureCondition: `realm > 1`,
  rewards: [],
};
