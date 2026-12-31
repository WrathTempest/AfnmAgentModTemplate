import rogueTradeHubSceneImage from '../../../assets/locations/isometric/rogueTradeHub.jpg';
import { GameLocation, Rarity } from '../../../types';
import { rogueTradeHubName } from '../locationNames';

import bg from '../../../assets/locations/bg/rogueTradeHub.png';
import icon from '../../../assets/locations/icon/rogueTradeHub.png';
import { tradeHubSeal } from '../../items/transportSeals/tradeHubTransportSeal';
import { getRealmQi } from '../../../util/getMaxQi';

import homeBg from '../../../assets/locations/bg/tradeHubHome.png';
import buffIcon from '../../../assets/house/crafting.png';
import { greedyAmbushHouseEvent } from '../../encounters/rougeTradeEvents/greedyAmbushHouseEvent';
import { rogueHouseAcquired } from '../../encounters/encounterFlags';
import { MenuBook } from '@mui/icons-material';
import { getNumericReward } from '../../../util/getNumericReward';
import { rogueTradeHubPillarCreationQuests } from '../../quests/pillarCreationLocations/rogueTradeHubRequests';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { marbledScale } from '../../items/material/scale';
import { shardsVMap } from '../../items/technique/shard';
import { rogueTradeHubAltarUnlocked } from '../../flags/unlockFlags';
import iconAsset from '../../../assets/locations/icon/MeditativeLuck.png';

export const rogueTradeHub: GameLocation = {
  locationArt: rogueTradeHubSceneImage,
  name: rogueTradeHubName,
  battleArena: 'cityBrick',
  description:
    'A gathering of free cultivators, be it exiles, outcasts, runaways, or ambitious young men and women. All who gather here are here for one of two reasons, to escape the nobles, or to try their luck out in the Northern Expanse. The lack of established cities created a need for goods, so this trade hub was made many years ago, and slowly improved and expanded as that need rose as well.',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'Reststop',
  ambience: 'Market',
  size: 'normal',
  unlocks: [],
  position: {
    x: 590,
    y: -6940,
  },
  buildings: [
    {
      kind: 'healer',
    
      position: { x: 0.22763043342843248, y: 0.5584473004642276 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [
          {
            name: marbledBone.name,
            stacks: 9,
          },
          {
            name: marbledClaw.name,
            stacks: 10,
          },
          {
            name: marbledFur.name,
            stacks: 11,
          },
          {
            name: marbledHide.name,
            stacks: 7,
          },
          {
            name: marbledScale.name,
            stacks: 13,
          },
          {
            name: shardsVMap.cloud.name,
            stacks: 3,
          },
          {
            name: shardsVMap.celestial.name,
            stacks: 5,
          },
          {
            name: shardsVMap.blood.name,
            stacks: 3,
          },
          {
            name: shardsVMap.blossom.name,
            stacks: 2,
          },
          {
            name: shardsVMap.fist.name,
            stacks: 2,
          },
          {
            name: shardsVMap.weapon.name,
            stacks: 4,
          },
        ],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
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
      costMultiplier: 2.75,
      refreshMonths: 1,
    
      position: { x: 0.5791750532597458, y: 0.5054268356395445 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [
          ...rogueTradeHubPillarCreationQuests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.5052610412747455, y: 0.727539593688893 },
},
    {
      kind: 'crafting',
    
      position: { x: 0.31477887550300865, y: 0.40511784813338714 },
},
    {
      kind: 'house',
      houseDef: {
        name: "Gambler's Courtyard",
        description:
          'A property situated in the cleanest portion of the Rogue Trade Hub of the north. Previously owned by loan sharks, generously donated after they lost a few teeth.',
        background: homeBg,
        screenEffect: 'dust',
        transportSeal: tradeHubSeal,
        qiDensity: getRealmQi('pillarCreation', 'Late'),
        fixedRooms: [
          {
            kind: 'crafting',
            name: 'Incense Filled Crafting Chamber',
            description: `A crafting room that was designed with decent standards. A juxtaposition to the quality of the buildings that make up the city, this room is sound proof and has a barrier to regulate qi levels and heat. However, the heavy smell of incense coats the room after years of misuse.`,
            moneyCost: getNumericReward(150, 'pillarCreation', 'Early'),
            realm: 'pillarCreation',
            rarity: 'qitouched',
            icon: MenuBook,
            buildMonths: 0,
            buffs: [
              {
                name: 'Tainted Refinement',
                icon: buffIcon,
                canStack: false,
                stats: undefined,
                effects: [
                  {
                    kind: 'createBuff',
                    buff: {
                      name: 'Flammable Scent',
                      icon: buffIcon,
                      canStack: false,
                      stats: {
                        intensity: {
                          value: 0.1,
                          stat: 'intensity',
                        },
                        control: {
                          value: -0.1,
                          stat: 'control',
                        },
                      },
                      effects: [
                        {
                          kind: 'addStack',
                          stacks: {
                            value: -1,
                            stat: undefined,
                          },
                        },
                      ],
                      stacks: 1,
                      displayLocation: 'completionRight',
                    },
                    stacks: {
                      value: 1,
                      stat: undefined,
                    },
                    condition: {
                      kind: 'chance',
                      percentage: 20,
                    },
                  },
                  {
                    kind: 'createBuff',
                    buff: {
                      name: 'Flame Retardant',
                      icon: buffIcon,
                      canStack: false,
                      stats: {
                        intensity: {
                          value: -0.1,
                          stat: 'intensity',
                        },
                        control: {
                          value: 0.1,
                          stat: 'control',
                        },
                      },
                      effects: [
                        {
                          kind: 'addStack',
                          stacks: {
                            value: -1,
                            stat: undefined,
                          },
                        },
                      ],
                      stacks: 1,
                      displayLocation: 'perfectionRight',
                    },
                    stacks: {
                      value: 1,
                      stat: undefined,
                    },
                    condition: {
                      kind: 'chance',
                      percentage: 20,
                    },
                  },
                ],
                stacks: 1,
                displayLocation: 'avatar',
              },
            ],
          },
        ],
        freeRooms: `5`,
      },
      unlockCondition: `1`,
      condition: rogueHouseAcquired,
    
      position: { x: 0.5023920166444491, y: 0.26755123669637115 },
},
    /*{
      kind: 'custom',
      name: `Gambling Den`,
      icon: gambleIcon,
      position: `middle`,
      condition: `0`, //disabled until this gets added at some point -- move away from a custom location, and becomes an actual screen
      eventSteps: [],
    },*/
    {
      kind: 'altar',
      condition: `hardmode && ${rogueTradeHubAltarUnlocked}`,
      buff: {
        name: 'Meditative Luck',
        icon: iconAsset,
        canStack: true,
        stats: {
          critchance: {
            value: 10,
            stat: undefined,
            scaling: 'stacks',
          },
          critmultiplier: {
            value: 30,
            stat: undefined,
            scaling: 'stacks',
          },
          overcrit: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        onRoundStartEffects: [],
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          overcrit: { value: 5, stat: undefined },
        },
      },
    
      position: { x: 0.8558516451343642, y: 0.41258788231606286 },
},
  ],
  events: [greedyAmbushHouseEvent],
  mapEvents: [],
  reputationName: rogueTradeHubName,
};
