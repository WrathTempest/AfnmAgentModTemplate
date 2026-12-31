import { festivalIngredients } from '../items/tutorialFestivalItems';
import { itemFlag } from '../../util/flag';
import type { Character } from '../../types/character';
import { zuangFu } from './zuangFu';
import { loremaster } from './loremaster';
import { genericMaleCultivator } from './genericMaleCultivator1';
import { genericFemaleCultivator2 } from './genericFemaleCultivator';
import { genericOldMan5 } from './generic/genericOldMan5';
import { heavenlyCarving } from '../items/tutorialFestivalItems';
import { nineMountainSectCultivatorsMI } from './nineMountain/maleCultivatorI';
import { heavenlySwordDiscipleMale } from './heavenlySword/heavenlySwordDiscipleMale';
import { jadeSerpentOuterDisciple } from './jadeSerpent/jadeSerpentOuterDisciple';
import { festivalLocationId } from '../locations/locationNames';
import {
  festivalActive,
  festivalTrainingAccepted,
  festivalShoppingAccepted,
} from '../tutorial/festivalFlags';

export const festivalElder: Character = {
  ...zuangFu,
  name: 'Festival Elder',
  displayName: zuangFu.name,
  bio: 'The village elder keeps track of the festival requests and receives offerings for the shrine.',
  condition: festivalActive,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'mundane',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      locations: [{ kind: 'static', condition: '1', location: festivalLocationId }],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: 'Festival Elder',
              text: `"The requests are on the board. Take whichever you like, and leave the rest to us. You've earned some time to enjoy the festival, after all."`,
            },
          ],
        },
      ],
    },
  ],
};

export const festivalBaker: Character = {
  ...genericMaleCultivator,
  name: 'Festival Baker',
  displayName: 'Baker',
  bio: "Flour dusts the baker's sleeves, and a row of cooling trays fills the bench beside the furnace.",
  condition: festivalActive,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'mundane',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      locations: [{ kind: 'static', condition: '1', location: festivalLocationId }],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: `openingBakeryVisited && ${itemFlag(festivalIngredients.name)} < 1 && openingBakingDone == 0`,
                  children: [
                    {
                      kind: 'speech',
                      character: 'Festival Baker',
                      pose: 'offering',
                      text: `"Used the lot? Take another bowl. We have plenty of dough."`,
                    },
                    { kind: 'addItem', item: festivalIngredients, amount: '3' },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: 'Festival Baker',
              text: `"Bring your tray to the Furnace Pagoda. Keep the filling inside the dough, and we should get something edible out of you."`,
            },
          ],
        },
      ],
    },
  ],
};

export const festivalLoremaster: Character = {
  ...loremaster,
  name: 'Festival Loremaster',
  displayName: loremaster.name,
  condition: festivalActive,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'mundane',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      locations: [{ kind: 'static', condition: '1', location: festivalLocationId }],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: 'Festival Loremaster',
              text: `"I am preparing a tale for tonight. If you want to hear it early, find my request on the board."`,
            },
          ],
        },
      ],
    },
  ],
};

export const festivalTrainer: Character = {
  ...genericFemaleCultivator2,
  name: 'Festival Trainer',
  displayName: 'Visiting Instructor',
  bio: 'A visiting cultivator offers lessons in combat techniques and crafting actions at the festival.',
  condition: `${festivalActive} && ${festivalTrainingAccepted}`,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'mundane',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      locations: [{ kind: 'static', condition: '1', location: festivalLocationId }],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: 'Festival Trainer',
              pose: 'offering',
              text: `"Bring me your questions about techniques or furnace actions. We can go through them together."`,
            },
          ],
        },
      ],
    },
  ],
};

export const festivalTravellingVendor: Character = {
  ...genericOldMan5,
  name: 'Festival Travelling Vendor',
  displayName: 'Travelling Vendor',
  bio: 'A travelling vendor has laid out painted carvings beneath the festival lanterns.',
  condition: `${festivalActive} && ${festivalShoppingAccepted}`,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'mundane',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      locations: [{ kind: 'static', condition: '1', location: festivalLocationId }],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: 'Festival Travelling Vendor',
              text: `"Carvings for the shrine? Come and see what I brought from the road."`,
            },
          ],
        },
      ],
      shopInteraction: [
        {
          condition: '1',
          stock: {
            mundane: [{ ...heavenlyCarving, stacks: 5 }],
            bodyForging: [],
            meridianOpening: [],
            qiCondensation: [],
            coreFormation: [],
            pillarCreation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1,
          introSteps: [
            {
              kind: 'speech',
              character: 'Festival Travelling Vendor',
              pose: 'offering',
              text: `The vendor lifts a painted carving from his cloth. "The Heavenly Carvings are here. Have a look."`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: 'Festival Travelling Vendor',
              text: `"If you want to buy anything else, you know where to find me."`,
            },
          ],
        },
      ],
    },
  ],
};

export const festivalNineMountainRecruiter: Character = {
  ...nineMountainSectCultivatorsMI[0],
  name: 'Festival Nine Mountain Recruiter',
  displayName: 'Nine Mountain Recruiter',
  condition: '0',
  definitions: [],
};

export const festivalHeavenlySwordRecruiter: Character = {
  ...heavenlySwordDiscipleMale,
  name: 'Festival Heavenly Sword Recruiter',
  displayName: 'Heavenly Sword Recruiter',
  condition: '0',
  definitions: [],
};

export const festivalJadeSerpentRecruiter: Character = {
  ...jadeSerpentOuterDisciple,
  name: 'Festival Jade Serpent Recruiter',
  displayName: 'Jade Serpent Recruiter',
  condition: '0',
  definitions: [],
};

export const tutorialFestivalCharacters: Character[] = [
  festivalElder,
  festivalBaker,
  festivalLoremaster,
  festivalTrainer,
  festivalTravellingVendor,
  festivalNineMountainRecruiter,
  festivalHeavenlySwordRecruiter,
  festivalJadeSerpentRecruiter,
];
