import { tr } from '../../../util/translation';
import { getRealmQi } from '../../../util/getMaxQi';
import houseBg from '../../../assets/screens/house/discipleRoom.png';
import { sectTransportSeal } from '../../items/transportSeals/sectTransportSeal';
import thirdMountainSceneImage from '../../../assets/locations/isometric/thirdMountain.jpg';
import bg from '../../../assets/locations/bg/thirdMountain.png';
import icon from '../../../assets/locations/icon/thirdMountain.png';
import { CraftingMission, GameLocation, SectMission } from '../../../types/location';
import { nineMountainSectName, thirdMountainName } from '../locationNames';
import { sectTreasureVault } from './sectTreasureVault';

import {
  bottleneckPillIMission,
  itemCraftingMissionsI,
  itemCraftingMissionsII,
  itemCraftingMissionsIII,
  itemCraftingMissionsIV,
  itemCraftingMissionsV,
  pillCraftingMissionsI,
  pillCraftingMissionsII,
  pillCraftingMissionsIII,
  pillCraftingMissionsIV,
  pillCraftingMissionsV,
  sectMissionsII,
  sectMissionsIII,
  sectMissionsIV,
  sectMissionsV,
} from '../../quests/sectLocations/sectMissions';
import { sectFavourExchangeMissions } from '../../quests/sectLocations/sectFavourExchangeMissions';
import { slipMissionEntries } from '../../quests/sectLocations/slipMissions';
import { tutorialComplete, tutorialCompleteMonth } from '../../quests/questFlags';

export const thirdMountain: GameLocation = {
  locationArt: thirdMountainSceneImage,
  name: thirdMountainName,
  battleArena: 'trainingSand',
  description:
    "The third mountain of the Nine Mountain Sect. Rows of tiled dormitories line the lower slopes, echoing with the thud of daily practice from crowded courtyards. Higher paths lead to the private compounds of inner and core disciples, where the qi of the mountain grows thicker. At the mountain's centre, thousands of seats descend around formation-braced platforms where outer and inner disciples fight for promotion before the assembled sect.",
  image: bg,
  icon,
  screenEffect: 'driftingLeaves',
  music: 'Sect',
  ambience: 'SectHall',
  position: { x: 357, y: 277 },
  size: 'small',
  unlocks: [],
  missions: [
    {
      quest: bottleneckPillIMission.name,
      condition: `${tutorialComplete} == 1 && (month-${tutorialCompleteMonth}) > 1`,
      rarity: 'qitouched',
      realm: 'bodyForging',
    },
    ...sectMissionsII.map<SectMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: 'qitouched',
      realm: 'meridianOpening',
    })),
    ...sectMissionsIII.map<SectMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: 'qitouched',
      realm: 'qiCondensation',
    })),
    ...sectMissionsIV.map<SectMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: 'qitouched',
      realm: 'coreFormation',
    })),
    ...sectMissionsV.map<SectMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: 'qitouched',
      realm: 'pillarCreation',
    })),
    ...slipMissionEntries,
    ...sectFavourExchangeMissions.map<SectMission>((e) => ({
      quest: e.quest.name,
      condition: '1',
      rarity: 'mundane',
      realm: e.realm,
    })),
  ],
  crafting: [
    ...pillCraftingMissionsI.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'bodyForging',
    })),
    ...itemCraftingMissionsI.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'bodyForging',
    })),
    ...pillCraftingMissionsII.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'meridianOpening',
    })),
    ...itemCraftingMissionsII.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'meridianOpening',
    })),
    ...pillCraftingMissionsIII.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'qiCondensation',
    })),
    ...itemCraftingMissionsIII.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'qiCondensation',
    })),
    ...pillCraftingMissionsIV.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'coreFormation',
    })),
    ...itemCraftingMissionsIV.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'coreFormation',
    })),
    ...pillCraftingMissionsV.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'pillarCreation',
    })),
    ...itemCraftingMissionsV.map<CraftingMission>((e) => ({
      quest: e.name,
      condition: '1',
      rarity: `qitouched`,
      realm: 'pillarCreation',
    })),
  ],
  buildings: [
    {
      position: { x: 0.49102751603776496, y: 0.1999978840900979 },
      kind: 'mission',
      offersCraftingMissions: true,
    },

    { kind: 'sectRegistry', position: { x: 0.4141259047927543, y: 0.814128938844357 } },
    { ...sectTreasureVault, position: { x: 0.7907083608456775, y: 0.24236771005925992 } },
    {
      position: { x: 0.19423866241044832, y: 0.5910275975597147 },
      kind: 'house',
      unlockCondition: '1',
      houseDef: {
        name: 'Sect Disciple Room',
        description:
          "A chamber provided to each of the sect's disciples to rest and cultivate in peace. The qi within this room is thin, a result of the uncounted numbers of other cultivators who have meditated here throughout the eons. A spare alcove is left at the back, large enough for the disciple to furnish a single room of their own choosing.",
        background: houseBg,
        screenEffect: 'dust',
        qiDensity: getRealmQi('bodyForging', 'Late'),
        fixedRooms: [],
        freeRooms: `1`,
        upgrades: [
          {
            condition: 'sectRank >= 1',
            description: tr(
              'The inner disciples of the Third Mountain live around a walled court. The clack of practice swords from the lower slopes is faint inside the gate. Qi gathers around the meditation mat in the shade of the lattice screens.',
            ),
            qiDensity: getRealmQi('qiCondensation', 'Late'),
            freeRooms: `3`,
          },
          {
            condition: 'sectRank >= 2',
            description: tr(
              'The house stands on a stone terrace of the Third Mountain, where the sect lodges its core disciples. Its windows overlook the tiled roofs of the compound, and dense qi seeps up from the mountain rock beneath the floor mats.',
            ),
            qiDensity: getRealmQi('pillarCreation', 'Late'),
            freeRooms: `5`,
          },
          {
            condition: 'sectRank >= 3',
            description: tr(
              'A stair cut into the upper slopes of the Third Mountain leads to a house reserved for a sect elder. Mist beads on the sill before the sun reaches the pines, and the weight of the qi can be felt on the threshold even with the door shut.',
            ),
            qiDensity: getRealmQi('worldShaping', 'Late'),
            freeRooms: `7`,
          },
        ],
        transportSeal: sectTransportSeal,
      },
    },
  ],
  reputationName: nineMountainSectName,
};
