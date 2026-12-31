import { Tutorial } from '../../types/tutorial';
import { breakthroughTutorial, cultivationTutorial } from './cultivationTutorial';
import { inventoryTutorial } from './inventoryTutorial';
import { manualPavilionTutorial } from './manualPavilionTutorial';
import { editStanceTutorial, setStanceTutorial } from './setStanceTutorial';
import { craftingTutorial } from './craftingTutorial';
import { missionHallTutorial } from './missionHallTutorial';
import { exploreWorldTutorial } from './exploreWorldTutorial';
import { combatTutorial } from './combatTutorial';
import { masteryTutorial } from './masteryTutorial';
import { herbFieldTutorial } from './herbFieldTutorial';
import { mineTutorial } from './mineTutorial';
import { mysticalRegionTutorial } from './mysticalRegionTutorial';
import { auctionTutorial } from './auctionTutorial';
import { dualCultivationTutorial } from './dualCultivationTutorial';
import { houseTutorial } from './houseTutorial';
import { stoneCuttingTutorial } from './stoneCuttingTutorial';
import { fallenStarTutorial } from './fallenStarTutorial';
import { pillarGridTutorial } from './pillarGridTutorial';
import { sublimeTutorial } from './sublimeTutorial';
import { expeditionTeamTutorial } from './expeditionTeamTutorial';
import { expeditionScreenTutorial } from './expeditionScreenTutorial';
import { formationTutorial } from './formationTutorial';
import { soulShardDelveTutorial } from './soulShardDelveTutorial';
import { lifeWorldTabTutorial } from './lifeWorldTabTutorial';
import { lifeEvolutionTabTutorial } from './lifeEvolutionTabTutorial';
import { lifeLifeTabTutorial } from './lifeLifeTabTutorial';
import { lifeManifestTabTutorial } from './lifeManifestTabTutorial';
import { researchTutorial } from './researchTutorial';
import { locationTutorial } from './locationTutorial';
import { battleArtsTutorial, sectBattleTutorial } from './sectBattleTutorial';

export const tutorials: Tutorial[] = [
  battleArtsTutorial,
  sectBattleTutorial,
  inventoryTutorial,
  cultivationTutorial,
  breakthroughTutorial,
  editStanceTutorial,
  locationTutorial,
  manualPavilionTutorial,
  setStanceTutorial,
  craftingTutorial,
  missionHallTutorial,
  exploreWorldTutorial,
  combatTutorial,
  masteryTutorial,
  herbFieldTutorial,
  mineTutorial,
  expeditionTeamTutorial,
  expeditionScreenTutorial,
  mysticalRegionTutorial,
  auctionTutorial,
  dualCultivationTutorial,
  houseTutorial,
  stoneCuttingTutorial,
  fallenStarTutorial,
  pillarGridTutorial,
  sublimeTutorial,
  formationTutorial,
  soulShardDelveTutorial,
  lifeWorldTabTutorial,
  lifeEvolutionTabTutorial,
  lifeLifeTabTutorial,
  lifeManifestTabTutorial,
  researchTutorial,
];

export const newGameTutorials: Tutorial[] = [
  inventoryTutorial,
  cultivationTutorial,
  breakthroughTutorial,
  editStanceTutorial,
  locationTutorial,
  manualPavilionTutorial,
  setStanceTutorial,
  craftingTutorial,
  missionHallTutorial,
  exploreWorldTutorial,
  combatTutorial,
  masteryTutorial,
];

/** Mechanics introduced through Meridian Opening, completed when skipping the opening. */
export const skipOpeningTutorials: Tutorial[] = [
  ...newGameTutorials,
  herbFieldTutorial,
  mineTutorial,
  houseTutorial,
  formationTutorial,
  fallenStarTutorial,
];
