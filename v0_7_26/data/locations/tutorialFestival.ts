import { tutorialContexts } from '../tutorial/tutorialContexts';
import type { GameLocation, Request, ShopItem } from '../../types/location';
import type { Realm } from '../../types/realm';
import background from '../../assets/locations/bg/liangTiaoVillageFestivalEvening.png';
import festivalLocationArt from '../../assets/locations/isometric/liangTiaoVillageFestivalEvening.jpg';
import nightBackground from '../../assets/locations/bg/liangTiaoVillageNight.png';
import formationBackground from '../../assets/locations/bg/liangTiaoVillageFormation.png';
import lightningBackground from '../../assets/locations/bg/liangTiaoVillageLightning.png';
import icon from '../../assets/locations/icon/tworiver.png';
import { buildingTypeIcon } from './buildingTypeIcon';
import {
  festivalFormationLocationId,
  festivalLightningLocationId,
  festivalLocationId,
  festivalLocationName,
  festivalNightLocationId,
  festivalNightLocationName,
  liangTiaoVillageName,
} from './locationNames';
import {
  festivalBakeryIntroduction,
  festivalBakingQuest,
  festivalTrainingQuest,
  festivalLoreQuest,
  festivalShoppingQuest,
  festivalTidaoQuest,
  festivalTournamentQuest,
  festivalTournament,
  festivalSteward,
} from '../quests/festivalQuests';
import {
  festivalBakeryVisited,
  festivalBakingAccepted,
  festivalShoppingAccepted,
  festivalTournamentAccepted,
  festivalTournamentCompleted,
  festivalTournamentHealed,
  festivalManualChosen,
  festivalRequestsComplete,
} from '../tutorial/festivalFlags';
import { leaveFestival } from '../events/festivalOpening';
import { festivalIngredients } from '../items/tutorialFestivalItems';

const emptyRealms = <T>(): Record<Realm, T[]> => ({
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
});

const festivalRequests: Request[] = [
  { quest: festivalBakingQuest.name, rarity: 'mundane', condition: 'openingBakingDone == 0' },
  { quest: festivalShoppingQuest.name, rarity: 'mundane', condition: 'openingShoppingDone == 0' },
  { quest: festivalTrainingQuest.name, rarity: 'mundane', condition: 'openingTrainingDone == 0' },
  { quest: festivalLoreQuest.name, rarity: 'mundane', condition: 'openingLoreDone == 0' },
  { quest: festivalTidaoQuest.name, rarity: 'mundane', condition: 'openingTidaoMet == 0' },
  { quest: festivalTournamentQuest.name, rarity: 'mundane', condition: `${festivalTournamentHealed} == 0 && ${festivalManualChosen} == 0` },
];

export const tutorialFestival: GameLocation = {
  name: festivalLocationId,
  battleArena: 'villageLane',
  displayName: festivalLocationName,
  description:
    'Festival lanterns hang over the river. Steam rises from the bakery, and a crowd gathers behind the tournament ropes.',
  image: background,
  locationArt: festivalLocationArt,
  icon,
  music: 'Liangtiao',
  ambience: 'Crowd',
  screenEffect: 'sparkle',
  position: { x: 2019, y: 406 },
  size: 'normal',
  realm: 'mundane',
  reputationName: liangTiaoVillageName,
  unlocks: [],
  worldMap: { generation: 'ignore' },
  tutorialContext: tutorialContexts.festivalLocation,
  leaveAction: {
    name: 'Leave early',
    alternateName: { condition: festivalRequestsComplete, name: 'Leave' },
    icon: buildingTypeIcon.house,
    coordinates: { x: 48, y: 72 },
    steps: leaveFestival,
  },
  buildings: [
    {
      kind: 'requestBoard',
      displayName: 'Festival Request Board',
      footerMessage: 'Take a request to aid the festival.',
      coordinates: { x: 52.8, y: 35.1 },
      offerAll: true,
      requests: {
        ...emptyRealms<Request>(),
        mundane: festivalRequests,
      },
    },
    {
      kind: 'crafting',
      condition: festivalBakingAccepted,
      coordinates: { x: 26.7, y: 26.9 },
      baseDaysOverride: 0,
      introduction: {
        condition: `${festivalBakeryVisited} == 0`,
        steps: festivalBakeryIntroduction,
      },
    },
    {
      kind: 'market',
      displayName: 'Visiting Market',
      condition: festivalShoppingAccepted,
      coordinates: { x: 54.2, y: 56.6 },
      refreshMonths: 1,
      costMultiplier: 1,
      itemPool: {
        ...emptyRealms<ShopItem>(),
        mundane: [{ name: festivalIngredients.name, stacks: 20 }],
      },
    },
    {
      kind: 'healer',
      condition: festivalTournamentCompleted,
      completionFlag: festivalTournamentHealed,
      coordinates: { x: 29.3, y: 45.8 },
      daysOverride: 0,
    },
    {
      kind: 'custom',
      name: 'Tournament Grounds',
      icon: buildingTypeIcon.trainingGround,
      condition: `${festivalTournamentAccepted} && ${festivalTournamentCompleted} == 0 && ${festivalManualChosen} == 0`,
      coordinates: { x: 40, y: 75 },
      eventSteps: festivalTournament,
    },
    {
      kind: 'custom',
      name: 'Arena Steward',
      icon: buildingTypeIcon.trainingGround,
      condition: `${festivalTournamentCompleted} && ${festivalTournamentHealed}`,
      coordinates: { x: 40, y: 75 },
      eventSteps: festivalSteward,
    },
  ],
};

/** Background only. Night is played entirely through event choices. */
export const tutorialFestivalNight: GameLocation = {
  name: festivalNightLocationId,
  battleArena: 'villageLane',
  displayName: festivalNightLocationName,
  description: 'Warm windows reflect in the river beneath the dark roofs of Liang Tiao.',
  image: nightBackground,
  icon,
  music: 'Liangtiao',
  ambience: 'Rain',
  screenEffect: 'dust',
  position: { x: 2019, y: 406 },
  size: 'normal',
  unlocks: [],
  worldMap: { generation: 'ignore' },
};

export const tutorialFestivalFormation: GameLocation = {
  ...tutorialFestivalNight,
  name: festivalFormationLocationId,
  image: formationBackground,
};

export const tutorialFestivalLightning: GameLocation = {
  ...tutorialFestivalNight,
  name: festivalLightningLocationId,
  image: lightningBackground,
};
