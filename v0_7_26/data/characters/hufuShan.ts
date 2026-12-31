import { Character } from '../../types/character';
import {
  fallingStarObservatoryName,
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  nineMountainSectName,
  shenHendaCityName,
  xiDianOutpostName,
} from '../locations/locationNames';

// Art prompt: 1man, male character, solo, only one person, elderly xianxia wanderer, full body, natural elderly proportions, weathered fair skin, bright blue eyes, amused smile, long white moustache and pointed beard, shoulder-length white hair beneath an enormous floppy dark-blue travelling hat with a wide uneven brim, round bronze fittings and a plain cloth hair tie, standing facing slightly right, relaxed grounded idle pose leaning lightly on a crooked wooden staff held in the right hand while the left arm hangs loose, layered faded blue and charcoal travel robes, shaggy brown fur-and-feather shoulder cape, many bronze medallions bead cords and pouches across the chest and belt, narrow muted-red front sash, baggy trousers and dark boots
import image from '../../assets/npc/hufuShan.png';
import hufuShanBowingPose from '../../assets/npc/hufuShan-bowing.png';
import hufuShanSmilingPose from '../../assets/npc/hufuShan-smiling.png';
import portrait from '../../assets/npc/hufuShanPortrait.png';
import {
  basicCloudTalismanIII,
  cloudTalismanI,
  cloudTalismanII,
} from '../items/talisman/cloudTalisman';
import { flowTalismanI, flowTalismanII, flowTalismanIII } from '../items/talisman/flowTalisman';
import {
  fragrantBlossomTalismanI,
  fragrantBlossomTalismanII,
  fragrantBlossomTalismanIII,
} from '../items/talisman/fragrantBlossomTalisman';
import {
  metalShardTalismanI,
  metalShardTalismanII,
  metalShardTalismanIII,
} from '../items/talisman/metalShardTalisman';
import { sunFuryTalismanI, sunFuryTalismanII } from '../items/talisman/sunFuryTalisman';
import { shieldTalismanMap } from '../items/talisman/shieldTalisman';
import { buildingFuryTalismanMap } from '../items/talisman/buildingFuryTalisman';
import { critSurgeTalismanMap } from '../items/talisman/critSurgeTalisman';
import { empowerTalismanMap } from '../items/talisman/empowerTalisman';
import { healTalismanMap } from '../items/talisman/healTalisman';
import { protectionTalismanMap } from '../items/talisman/protectionTalisman';
import { vowTalismans } from '../items/talisman/vowTalismans';
import {
  buildingFuryTalismanIIIRecipe,
  buildingFuryTalismanIVRecipe,
  buildingFuryTalismanVRecipe,
  buildingFuryTalismanVIRecipe,
} from '../items/recipes/talisman/buildingFuryTalismanRecipe';
import {
  critSurgeTalismanIIIRecipe,
  critSurgeTalismanIVRecipe,
  critSurgeTalismanVRecipe,
  critSurgeTalismanVIRecipe,
} from '../items/recipes/talisman/critSurgeTalismanRecipe';
import {
  empowerTalismanIIIRecipe,
  empowerTalismanIVRecipe,
  empowerTalismanVRecipe,
  empowerTalismanVIRecipe,
} from '../items/recipes/talisman/empowerTalismanRecipe';
import {
  healTalismanIIIRecipe,
  healTalismanIVRecipe,
  healTalismanVRecipe,
  healTalismanVIRecipe,
} from '../items/recipes/talisman/healTalismanRecipe';
import {
  protectionTalismanIIIRecipe,
  protectionTalismanIVRecipe,
  protectionTalismanVRecipe,
  protectionTalismanVIRecipe,
} from '../items/recipes/talisman/protectionTalismanRecipe';
import {
  shieldTalismanIIIRecipe,
  shieldTalismanIVRecipe,
  shieldTalismanVRecipe,
  shieldTalismanVIRecipe,
} from '../items/recipes/talisman/shieldTalismanRecipe';
import { dantianInfusion } from '../items/breakthrough/bodyForging';
import { curatorAssisted } from '../quests/questFlags';

const hufuShanSpokenTo = 'hufuShanSpokenTo';

const hufuShanName = 'Wandering Trader Hufu Shan';
export const hufuShan: Character = {
  gender: 'male',
  name: hufuShanName,
  allegiance: undefined,
  bio: 'A travelling talisman trader, with a wide grin and a equally wide selection of hand-crafted talismans.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      shopInteraction: [
        {
          condition: '1',
          notifyCondition: `${hufuShanSpokenTo} == 0`,
          introSteps: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: hufuShanName,
                      text: `Hufu Shan slides the talismans on display back into their cases and unlocks a narrow drawer beneath the counter. "Senior {forename}. The sixth-realm recipes are in here. I thought you'd want to see them first."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: hufuShanName,
                      pose: 'bowing',
                      text: `"An honour, senior. I've set out the finest pieces today. If anything warrants a closer look, just say so."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= coreFormation',
                  children: [
                    {
                      kind: 'speech',
                      character: hufuShanName,
                      pose: 'bowing',
                      text: `"Senior cultivator. Looking for talismans? I carry a solid range for cultivators at every stage."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: hufuShanName,
                      pose: 'smiling',
                      text: `"Hey kid, looking for some talismans?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'flag',
              flag: hufuShanSpokenTo,
              value: '1',
              global: true,
            },
          ],
          exitSteps: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: hufuShanName,
                      pose: 'smiling',
                      text: `"Be seeing ya, Senior. You know which drawer to ask for."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: hufuShanName,
                      pose: 'smiling',
                      text: `"Be seeing ya."`,
                    },
                  ],
                },
              ],
            },
          ],
          stock: {
            mundane: [],
            bodyForging: [
              ...[
                flowTalismanI,
                fragrantBlossomTalismanI,
                shieldTalismanMap.bodyForging,
                buildingFuryTalismanMap.bodyForging,
                cloudTalismanI,
                critSurgeTalismanMap.bodyForging,
                empowerTalismanMap.bodyForging,
                healTalismanMap.bodyForging,
                metalShardTalismanI,
                protectionTalismanMap.bodyForging,
                sunFuryTalismanI,
                ...vowTalismans.filter((e) => e.realm === 'bodyForging'),
              ].map((e) => ({ ...e, stacks: 1 })),
              { ...dantianInfusion, stacks: 1, valueTier: 2, condition: curatorAssisted },
            ],
            meridianOpening: [
              ...[
                flowTalismanII,
                fragrantBlossomTalismanII,
                shieldTalismanMap.meridianOpening,
                buildingFuryTalismanMap.meridianOpening,
                cloudTalismanII,
                critSurgeTalismanMap.meridianOpening,
                empowerTalismanMap.meridianOpening,
                healTalismanMap.meridianOpening,
                metalShardTalismanII,
                protectionTalismanMap.meridianOpening,
                sunFuryTalismanII,
                ...vowTalismans.filter((e) => e.realm === 'meridianOpening'),
              ].map((e) => ({ ...e, stacks: 1 })),
            ],
            qiCondensation: [
              ...[
                flowTalismanIII,
                fragrantBlossomTalismanIII,
                metalShardTalismanIII,
                basicCloudTalismanIII,
                shieldTalismanMap.qiCondensation,
                buildingFuryTalismanMap.qiCondensation,
                critSurgeTalismanMap.qiCondensation,
                empowerTalismanMap.qiCondensation,
                healTalismanMap.qiCondensation,
                protectionTalismanMap.qiCondensation,
                ...vowTalismans.filter((e) => e.realm === 'qiCondensation'),
              ].map((e) => ({ ...e, stacks: 1 })),
              {
                ...buildingFuryTalismanIIIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...critSurgeTalismanIIIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...empowerTalismanIIIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...healTalismanIIIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...protectionTalismanIIIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...shieldTalismanIIIRecipe,
                stacks: 1,
                valueTier: 10,
              },
            ],
            coreFormation: [
              ...[
                shieldTalismanMap.coreFormation,
                buildingFuryTalismanMap.coreFormation,
                critSurgeTalismanMap.coreFormation,
                empowerTalismanMap.coreFormation,
                healTalismanMap.coreFormation,
                protectionTalismanMap.coreFormation,
                ...vowTalismans.filter((e) => e.realm === 'coreFormation'),
              ].map((e) => ({ ...e, stacks: 1 })),
              {
                ...buildingFuryTalismanIVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...critSurgeTalismanIVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...empowerTalismanIVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...healTalismanIVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...protectionTalismanIVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...shieldTalismanIVRecipe,
                stacks: 1,
                valueTier: 10,
              },
            ],
            pillarCreation: [
              {
                ...buildingFuryTalismanVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...critSurgeTalismanVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...empowerTalismanVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...healTalismanVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...protectionTalismanVRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...shieldTalismanVRecipe,
                stacks: 1,
                valueTier: 10,
              },
            ],
            lifeFlourishing: [
              {
                ...buildingFuryTalismanVIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...critSurgeTalismanVIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...empowerTalismanVIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...healTalismanVIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...protectionTalismanVIRecipe,
                stacks: 1,
                valueTier: 10,
              },
              {
                ...shieldTalismanVIRecipe,
                stacks: 1,
                valueTier: 10,
              },
            ],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1,
        },
      ],
      encounters: [],
      locations: [
        {
          kind: 'wander',
          condition: '1',
          route: [
            {
              location: fallingStarObservatoryName,
              duration: { min: 2, max: 4 },
            },
            {
              location: liangTiaoVillageName,
              duration: { min: 2, max: 2 },
            },
            {
              location: xiDianOutpostName,
              duration: { min: 2, max: 2 },
            },
            {
              location: nineMountainSectName,
              duration: { min: 2, max: 2 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 1, max: 3 },
            },
            {
              location: mausoleumGateName,
              duration: { min: 1, max: 3 },
            },
            {
              location: shenHendaCityName,
              duration: { min: 1, max: 3 },
            },
            {
              location: '',
              duration: { min: 4, max: 6 },
            },
          ],
        },
      ],
    },
  ],
  image: image,
  poses: {
    bowing: hufuShanBowingPose,
    smiling: hufuShanSmilingPose,
  },
  portrait: portrait,
};
