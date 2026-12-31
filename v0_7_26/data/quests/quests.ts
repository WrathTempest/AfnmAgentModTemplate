import { theEngravingHall } from './theEngravingHall';
import { replicatingAttunement } from './replicatingAttunement';
import { festivalInductionQuest } from './festivalInductionQuest';
import { theFallenRoad } from './theFallenRoad';
import { festivalLeaveQuest } from './festivalLeaveQuest';
import { sectPromotionQuest } from './sectPromotionQuest';
import { sectBattleQuests } from './sectBattleQuests';
import { sectBattleMissionQuests } from './sectBattles/quests';
import { festivalQuests } from './festivalQuests';
import { wanderingHerb4Quest } from './wanderingHerb4';
import { Quest } from '../../types/quest';
import { aeiMaQuests } from './aeiMa/aeiMaQuests';
import { fallenStarDevastation } from './fallenStarDevastation/fallenStarDevastation';
import { feitengResistanceQuest } from './feitengResistanceQuest';
import { flameOfCreation } from './flameOfCreation';
import { forgelordsWorkshopQuests } from './forgelordsWorkshop';
import { needleFairyHuntQuest } from './needleFairyHuntQuest';
import { needleFairysDisappearance } from './needleFairysDisappearance/needleFairysDisappearance';
import { piLipQuests } from './piLip/piLipQuests';
import { ziLiangQuests } from './ziLiang/ziLiangQuests';
import { shadowsBeneath } from './shadowsBeneath';
import { skypiercerQuest } from './skypiercerQuest';
import { theShadowDisciple } from './theShadowDisciple';
import { theSpiritFields } from './theSpiritFields';
import { tieOfFateQuests } from './tieOfFate';
import { trialsOfWorthinessQuest } from './trialsOfWorthinessQuest';
import { wanderingHerb2Quest, wanderingHerb3Quest, wanderingHerbQuest } from './wanderingHerb';
import { bodyForgingLocationQuests } from './bodyForgingLocations/bodyForgingLocationQuests';
import { meridianOpeningLocationQuests } from './meridianOpeningLocations/meridianOpeningLocationQuests';
import { sectLocationQuests } from './sectLocations/sectLocationQuests';
import { qiCondensationLocationQuests } from './qiCondensationLocations/qiCondensationLocationQuests';
import { cloakOfShadows } from './cloakOfShadows/cloakOfShadows';
import { legacyOfTheMaster } from './legacyOfTheMaster';
import { flameOfTheFallen } from './flameOfTheFallen';
import { northernWastesQuests } from './northernWastes/northernWastesQuests';
import { alchemyInvesment } from '../encounters/alchemyInvestment';
import { stirringInTheDepths } from './stirringInTheDepths';
import { flameOfTheStars } from './flameOfTheStars';
import { stokingTheFlame } from './stokingTheFlame';
import { wastelandMissions } from './coreFormationLocations/wastelandMissions';
import { researchCampMissions } from './coreFormationLocations/researchCampMissions';
import { theDefilersPath } from './theDefilersPath';
import {
  restoringRavineStronghold,
  ravineCultivationI,
  ravineCultivationII,
  ravineWorkshopsI,
  ravineWorkshopsII,
  ravineDisciplesI,
  ravineDisciplesII,
} from './restoringRavineStronghold';
import { researchCampRequests } from './coreFormationLocations/researchCampRequests';
import { immortalFangSocietyQuests } from './immortalFangSociety/immortalFangSocietyQuests';
import { celadonFlameBrewersQuests } from './celadonFlameBrewers/celadonFlameBrewersQuests';
import { theNorthernWastes } from './theNorthernWastes';
import { chasmSanctuary } from './coreFormationLocations/chasmSanctuary';
import { puppetFactoryUpgrade } from './coreFormationLocations/puppetFactoryUpgradeQuest';
import { puppetFactoryExpansion } from './coreFormationLocations/puppetFactoryExpansionQuest';
import { unsettledPlateau } from './exaltedQuests/unsettledPlateau';
import { shenTianAccess } from './shenTianAccess';
import { forbiddenKnowledgeQuest } from './forbiddenKnowledgeQuest';
import { pillarCreationLocationQuests } from './pillarCreationLocations/pillarCreationLocationQuests';
import { goldenPath } from './goldenPath';
import { pathOfSublimeCrafting } from './pathOfSublimeCrafting';
import { tidaoFengFinalConfrontationQuest } from './tidaoFengFinalConfrontation';
import { starObserverQuests } from './starObservers/starObserverQuests';
import { unseenCalamity } from './moHaolang/unseenCalamity';
import { formationTendingMissions } from '../characters/moHaolang/utils/formationTendingQuestHelper';
import { eyesUponTheHeavensQuest } from './eyesUponTheHeavens';
import { flameOfDiscordance } from './flameOfDiscordance';
import { flameOfPurity } from './flameOfPurity';
import { heavenlySwordQuests } from './heavenlySword/heavenlySwordQuests';
import { theOldWayQuest } from './theOldWay/theOldWayQuest';
import { chasmAltar } from './coreFormationLocations/chasmAltar';
import { eldersOrigins } from './elderOrigins';
import { learningFormations } from './learningFormationsQuest';
import { theRecordedWorking } from './yanshiYun/theRecordedWorking';
import { theEldersPattern } from './theEldersPattern';
import { forgeWorksQuest } from './harmonies/forgeWorksQuest';
import { alchemicalArtsQuest } from './harmonies/alchemicalArtsQuest';
import { inscribedPatternsQuest } from './harmonies/inscribedPatternsQuest';
import { spiritualResonanceQuest } from './harmonies/spiritualResonanceQuest';
import { enhancingEchoQuest } from './harmonies/enhancingEchoQuest';
import { eccentricDecreeQuest } from './harmonies/eccentricDecreeQuest';
import { captivatingCadenceQuest } from './harmonies/captivatingCadenceQuest';
import { returningCycleQuest } from './harmonies/returningCycleQuest';
import { suLianhuaQuests } from './suLianhuaQuests';
import { theInfiniteBeyond } from './theInfiniteBeyond';
import { peersGuidance } from './peersGuidance';
import { bodyForgingGuidanceQuests } from './bodyForgingGuidance/bodyForgingGuidanceQuests';

export const quests: Quest[] = [
  theEngravingHall,
  replicatingAttunement,
  theFallenRoad,
  ...festivalQuests,
  festivalInductionQuest,
  sectPromotionQuest,
  ...sectBattleQuests,
  ...sectBattleMissionQuests,
  festivalLeaveQuest,
  ...bodyForgingLocationQuests,
  ...bodyForgingGuidanceQuests,
  ...meridianOpeningLocationQuests,
  ...qiCondensationLocationQuests,
  ...sectLocationQuests,
  skypiercerQuest,
  peersGuidance,
  ...tieOfFateQuests,
  ...forgelordsWorkshopQuests,
  trialsOfWorthinessQuest,
  shadowsBeneath,
  needleFairysDisappearance,
  feitengResistanceQuest,
  flameOfCreation,
  flameOfDiscordance,
  flameOfPurity,
  needleFairyHuntQuest,
  eyesUponTheHeavensQuest,
  ...piLipQuests,
  ...aeiMaQuests,
  ...ziLiangQuests,
  theSpiritFields,
  theShadowDisciple,
  alchemyInvesment,
  wanderingHerbQuest,
  cloakOfShadows,
  legacyOfTheMaster,
  flameOfTheFallen,
  flameOfTheStars,
  ...northernWastesQuests,
  stirringInTheDepths,
  stokingTheFlame,
  unsettledPlateau,
  ...wastelandMissions,
  ...researchCampMissions,
  ...researchCampRequests,
  theDefilersPath,
  restoringRavineStronghold,
  ravineCultivationI,
  ravineCultivationII,
  ravineWorkshopsI,
  ravineWorkshopsII,
  ravineDisciplesI,
  ravineDisciplesII,

  ...immortalFangSocietyQuests,
  ...celadonFlameBrewersQuests,
  ...starObserverQuests,
  ...formationTendingMissions,
  wanderingHerb2Quest,
  wanderingHerb3Quest,
  wanderingHerb4Quest,
  theNorthernWastes,
  chasmSanctuary,
  puppetFactoryUpgrade,
  puppetFactoryExpansion,
  shenTianAccess,
  forbiddenKnowledgeQuest,
  fallenStarDevastation,
  ...pillarCreationLocationQuests,
  goldenPath,
  pathOfSublimeCrafting,
  tidaoFengFinalConfrontationQuest,
  unseenCalamity,
  ...heavenlySwordQuests,
  theOldWayQuest,
  chasmAltar,
  eldersOrigins,
  learningFormations,
  theRecordedWorking,
  theEldersPattern,
  forgeWorksQuest,
  alchemicalArtsQuest,
  inscribedPatternsQuest,
  spiritualResonanceQuest,
  enhancingEchoQuest,
  eccentricDecreeQuest,
  captivatingCadenceQuest,
  returningCycleQuest,
  ...suLianhuaQuests,
  theInfiniteBeyond,
];

export const questMap: { [key: string]: Quest } = quests.reduce(function (map, obj) {
  map[obj.name] = obj;
  return map;
}, {});

console.log('Loaded quests', Date.now());
