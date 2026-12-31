import { artisansCommendationTrigger } from './artisansCommendation';
import { engravingHallTrigger } from '../quests/theEngravingHall';
import { wanderingHerb4Trigger } from '../quests/wanderingHerb4';
import { firmasphereRuinsFallTrigger } from './firmasphereRuinsFall';
import { heavenfallWreckageEnterTrigger } from './heavenfallWreckageEnter';
import { sectBattleQuestTriggers } from '../quests/sectBattleQuests';
import { festivalStewardReminder } from '../quests/festivalQuests';
import { festivalRequestsCompleteTrigger } from './festivalRequestsComplete';
import { TriggeredEvent } from '../../types/event';
import { discipleExhaustionEncounterTrigger } from './discipleExhaustionEncounter';
import { crystalShoreEnterEventTrigger } from './crystalShoreEnter';
import { friendsIntroEventTrigger, festivalFriendsIntroTrigger } from './friendsIntro';
import { ziLiangIntroEventTrigger } from './ziLiangIntroEvent';
import { herbFieldEnterTrigger } from './herbFieldEnter';
import { liangTiaoVillageReturnTrigger } from './liangTiaoVillageReturn';
import { mausoleumGateEnterEventTrigger } from './mausoleumGateEnter';
import { observatoryEnterEventTrigger } from './observatoryEnter';
import { postMeridianOpeningBreakthroughEventTrigger } from './postMeridianOpeningBreakthrough';
import { postQiCondensationBreakthroughEventTrigger } from './postQiCondensationBreakthrough';
import { jiaoRestStopEnterTrigger } from './jiaoRestStopEnter';
import { secondMountainEnterEventTrigger } from './secondMountainEnter';
import { shadowCloakInviteEventTrigger } from './shadowCloakInviteEvent';
import { shadowSicknessRecipeEventTrigger } from './shadowSicknessRecipeEvent';
import { shiaoGianMeetingTrigger } from './shiaoGianMeeting';
import { shiaoGianShenHendaMeetTrigger } from './shiaoGianShenHendaMeet';
import { spiritMineEnterTrigger } from './spiritMineEnter';
import { tombOfLuBuLinEnterTrigger } from './tombOfLuBuLinEnter';
import { libraryEnterTrigger } from './libraryEnter';
import { haggardNobleEncounterTrigger } from './haggardNobleEncounter';
import { shiaoGianShenHendaHarrassmentRepeatTrigger } from './shiaoGianShenHendaHarrassmentRepeat';
import { lingxiIntroductionEventTriggers } from './lingxiIntroductionEvents';
import { gateOfSlaughterEnterEventTrigger } from './gateOfSlaughterEnter';
import { researchCampEnterEventTrigger } from './researchCampEnter';
import { animatedMasterpieceUnlockEventTrigger } from './animatedMasterpieceUnlockEvent';
import { beastWaveTrophyEventTrigger } from './beastWaveTrophyEvent';
import { tidaoFengBadPathEvents } from './tidaoFengBadPath/tidaoFengBadPath';
import { shadowCloakEvents } from './shadowCloak/shadowCloakEvents';
import { jiaohuaLinEncounterTrigger } from './jiaohuaLinEncounter';
import { shiaoGianShenHendaCoreFormationTrigger } from './shiaoGianShenHendaCoreFormation';
import { crystalShoreExaltedTrigger } from './exaltedTrigger/crystalShoreExaltedEvent';
import { jiaoRestStopExaltedTrigger } from './exaltedTrigger/jiaoRestStopExaltedEvent';
import { nineMountainSectExaltedTrigger } from './exaltedTrigger/nineMountainSectExaltedEvent';
import { researchCampExaltedTrigger } from './exaltedTrigger/researchCampExaltedEvent';
import { liangTiaoVillageExaltedTrigger } from './exaltedTrigger/liangTiaoVillageExaltedEvent';
import { xidianOutpostExaltedEventTrigger } from './exaltedTrigger/xidianOutpostExaltedEvent';
import { shenHendaExaltedEventTrigger } from './exaltedTrigger/shenHendaExaltedEvent';
import { shenTianCourtExaltedTrigger } from './exaltedTrigger/shenTianCourtExaltedEvent';
import { unsettledPlateauMessageTrigger } from './exaltedTrigger/unsettledPlateauMessageEvent';
import { shenTianCourtIntroEventTrigger } from './shenTianCourtIntro';
import { upperArchivesEnterTrigger } from './upperArchivesEnter';
import { formationMasterIntro } from './formationMaster/formationMasterIntro';
import { yanPaoIntro } from './yanPao/yanPaoIntro';
import { teamUpEvents } from './teamUpEvents/teamUpEvents';
import { beastWaveAssistTrophyEventTrigger } from './beastWaveAssistTrophyEvent';
import { fallenStarCompleteEventTrigger } from './fallenStarCompleteEvent';
import { fallenStarDevastationEventTrigger } from './fallenStar/fallenStarDevastation';
import { needleFairyDisappearanceEventTrigger } from './pillarCreation/needleFairyDisappearance';
import { shenHendaAlchemistBuyerApprehendedTrigger } from './exaltedTrigger/shenHendaAlchemistBuyerApprehended';
import { shadowCloakMessageTrigger } from './shadowCloakMessage';
import { starObserversDamagedTrigger } from './starObserversDamagedEvent';
import { kuangMinerIntroTrigger } from './kuangMinerIntro';
import { spiritMineEarlyAccessTrigger } from './spiritMineEarlyAccess';
import { herbFieldEarlyAccessTrigger } from './herbFieldEarlyAccess';
import { carefulInvestmentUnlockTrigger } from './auctionTechniques/carefulInvestmentUnlockEvent';
import { knowTheMarketUnlockTrigger } from './auctionTechniques/knowTheMarketUnlockEvent';
import { riskyGambleUnlockTrigger } from './auctionTechniques/riskyGambleUnlockEvent';
import { lingxiShiaoConfrontationTrigger } from './lingxiShiaoConfrontation';
import {
  lingxiBreakupTeaHouseTrigger,
  lingxiBreakupReagentStallTrigger,
  lingxiBreakupRainTrigger,
  lingxiBreakupTrainingGroundTrigger,
  lingxiBreakupPorterTrigger,
  lingxiBreakupCrowdTrigger,
  lingxiBreakupCornerTrigger,
} from './lingxiBreakupEncounters';
import { earlyMysticalRegionTidaoFengMeetEventTrigger } from './earlyMysticalRegionTidaoFengMeet';
import { heavenlySwordFirstEnterEventTrigger } from './pillarCreation/heavenlySwordFirstEnter';
import { tradeHubFirstEnterEventTrigger } from './pillarCreation/tradeHubFirstEnter';
import { heavenlySwordExpeditionExplainedTrigger } from './pillarCreation/heavenlySwordExpeditionExplanation';
import { yuMaiMineRefusalTrigger } from './yuMaiMineRefusal';
import { theOldWayFirstArrivalTrigger } from './theOldWayFirstArrival';
import { jadeSerpentFriendlyAccessTrigger } from './jadeSerpentFriendlyAccess';
import { shenHendaAltarSellerTrigger } from './randomAltarSellerEvent';
import { secondMountainAltarUnlockEventTrigger } from './secondMountainAltarUnlock';
import { rogueAltarSellerTrigger } from './randomAltarSellerRogueTradeHubEvent';
import { postLifeFlourishingBreakthroughEventTrigger } from './postLfBreakthroughEvent';
import { postCfBreakthroughTriggeredEvent } from './postCfBreakthroughEvent';
import { postPCBreakthroughTriggeredEvent } from './postPCBreakthroughEvent';
import { alchemicalArtsUnlockTrigger } from '../quests/harmonies/alchemicalArtsQuest';
import { inscribedPatternsUnlockTrigger } from '../quests/harmonies/inscribedPatternsQuest';
import { spiritualResonanceUnlockTrigger } from '../quests/harmonies/spiritualResonanceQuest';
import { enhancingEchoUnlockTrigger } from '../quests/harmonies/enhancingEchoQuest';
import { eccentricDecreeUnlockTrigger } from '../quests/harmonies/eccentricDecreeQuest';
import { captivatingCadenceUnlockTrigger } from '../quests/harmonies/captivatingCadenceQuest';
import { hanWeiguangStoryTriggers } from './hanWeiguangStory';
import { suLianhuaStoryTriggers } from './suLianhuaStory';
import { forewomanForgingGuidanceTrigger } from './forewomanForgingGuidance';
import { tongForgingGuidanceTrigger } from './tongForgingGuidance';

export const tutorialTriggers: TriggeredEvent[] = [
  festivalStewardReminder,
  festivalRequestsCompleteTrigger,
  festivalFriendsIntroTrigger,
  friendsIntroEventTrigger,
];

export const bodyForgingTriggers: TriggeredEvent[] = [
  ziLiangIntroEventTrigger,
  fallenStarDevastationEventTrigger,
  formationMasterIntro,
  forewomanForgingGuidanceTrigger,
  tongForgingGuidanceTrigger,
];

const meridianOpeningTriggers: TriggeredEvent[] = [
  discipleExhaustionEncounterTrigger,
  postMeridianOpeningBreakthroughEventTrigger,
  observatoryEnterEventTrigger,
  crystalShoreEnterEventTrigger,
  secondMountainEnterEventTrigger,
  liangTiaoVillageReturnTrigger,
  shiaoGianMeetingTrigger,
  mausoleumGateEnterEventTrigger,
  shadowSicknessRecipeEventTrigger,
  spiritMineEnterTrigger,
  spiritMineEarlyAccessTrigger,
  kuangMinerIntroTrigger,
  herbFieldEnterTrigger,
  herbFieldEarlyAccessTrigger,
  yanPaoIntro,
  tombOfLuBuLinEnterTrigger,
  ...hanWeiguangStoryTriggers,
  ...suLianhuaStoryTriggers,
];

const qiCondensationTriggers: TriggeredEvent[] = [
  postQiCondensationBreakthroughEventTrigger,
  shiaoGianShenHendaMeetTrigger,
  shadowCloakInviteEventTrigger,
  jiaoRestStopEnterTrigger,
  libraryEnterTrigger,
  haggardNobleEncounterTrigger,
  shiaoGianShenHendaHarrassmentRepeatTrigger,
  carefulInvestmentUnlockTrigger,
  knowTheMarketUnlockTrigger,
  riskyGambleUnlockTrigger,
  ...lingxiIntroductionEventTriggers,
  lingxiShiaoConfrontationTrigger,
  lingxiBreakupTeaHouseTrigger,
  lingxiBreakupReagentStallTrigger,
  lingxiBreakupRainTrigger,
  lingxiBreakupTrainingGroundTrigger,
  lingxiBreakupPorterTrigger,
  lingxiBreakupCrowdTrigger,
  lingxiBreakupCornerTrigger,
  ...shadowCloakEvents,
  ...teamUpEvents,
  earlyMysticalRegionTidaoFengMeetEventTrigger,
  alchemicalArtsUnlockTrigger,
  spiritualResonanceUnlockTrigger,
  enhancingEchoUnlockTrigger,
  captivatingCadenceUnlockTrigger,
];

const coreFormationTriggers: TriggeredEvent[] = [
  firmasphereRuinsFallTrigger,
  heavenfallWreckageEnterTrigger,
  postCfBreakthroughTriggeredEvent,
  gateOfSlaughterEnterEventTrigger,
  researchCampEnterEventTrigger,
  animatedMasterpieceUnlockEventTrigger,
  beastWaveTrophyEventTrigger,
  beastWaveAssistTrophyEventTrigger,
  ...tidaoFengBadPathEvents,
  jiaohuaLinEncounterTrigger,
  shiaoGianShenHendaCoreFormationTrigger,
  shenHendaAlchemistBuyerApprehendedTrigger,
  shenTianCourtIntroEventTrigger,
  shenHendaAltarSellerTrigger,
  secondMountainAltarUnlockEventTrigger,
  rogueAltarSellerTrigger,
  inscribedPatternsUnlockTrigger,
];

const exaltedTriggers: TriggeredEvent[] = [
  crystalShoreExaltedTrigger,
  jiaoRestStopExaltedTrigger,
  nineMountainSectExaltedTrigger,
  researchCampExaltedTrigger,
  liangTiaoVillageExaltedTrigger,
  xidianOutpostExaltedEventTrigger,
  shenHendaExaltedEventTrigger,
  shenTianCourtExaltedTrigger,
  unsettledPlateauMessageTrigger,
];

const pillarCreationTriggers: TriggeredEvent[] = [
  wanderingHerb4Trigger,
  postPCBreakthroughTriggeredEvent,
  upperArchivesEnterTrigger,
  shadowCloakMessageTrigger,
  fallenStarCompleteEventTrigger,
  needleFairyDisappearanceEventTrigger,
  starObserversDamagedTrigger,
  heavenlySwordFirstEnterEventTrigger,
  tradeHubFirstEnterEventTrigger,
  heavenlySwordExpeditionExplainedTrigger,
  yuMaiMineRefusalTrigger,
  theOldWayFirstArrivalTrigger,
  jadeSerpentFriendlyAccessTrigger,
  eccentricDecreeUnlockTrigger,
];

const lifeFlourishingTriggers: TriggeredEvent[] = [
  engravingHallTrigger,
  postLifeFlourishingBreakthroughEventTrigger,
  artisansCommendationTrigger,
];

export const triggeredEvents: TriggeredEvent[] = [
  ...sectBattleQuestTriggers,
  ...tutorialTriggers,
  ...bodyForgingTriggers,
  ...meridianOpeningTriggers,
  ...qiCondensationTriggers,
  ...coreFormationTriggers,
  ...exaltedTriggers,
  ...pillarCreationTriggers,
  ...lifeFlourishingTriggers,
];
