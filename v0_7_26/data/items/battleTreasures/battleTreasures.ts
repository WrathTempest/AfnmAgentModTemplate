import type { BattleTreasureItem } from '../../../types/item';
import { ravineCommandSeal } from './ravineCommandSeal';
import { jadeCanopy } from './jadeCanopy';
import { fractureBell } from './fractureBell';
import { rainBasin } from './rainBasin';
import { emberTally } from './emberTally';
import { thornMirror } from './thornMirror';
import { shelterChime } from './shelterChime';
import { outpostSignalLantern } from './outpostSignalLantern';
import { beastwardStandard } from './beastwardStandard';
import { starwatchRelayLens } from './starwatchRelayLens';
import { wayfarersRainJar } from './wayfarersRainJar';
import { lastLineGong } from './lastLineGong';
import { siegefireHammer } from './siegefireHammer';
import { surveyorsCleansingCenser } from './surveyorsCleansingCenser';
import { crimsonDividendTally } from './crimsonDividendTally';
import { marchingFistDrum } from './marchingFistDrum';
import { marrowguardGong } from './marrowguardGong';
import { stormsteelRack } from './stormsteelRack';
import { puppetRelaySpindle } from './puppetRelaySpindle';
import { jadeSeedJar } from './jadeSeedJar';
import { mulchBrazier } from './mulchBrazier';
import { copperStormVane } from './copperStormVane';
import { rimeLamp } from './rimeLamp';
import { turningSunDial } from './turningSunDial';
import { moonwellBasin } from './moonwellBasin';
import { coagulatingCup } from './coagulatingCup';
import { bloodweftBanner } from './bloodweftBanner';
import { wardStakes } from './wardStakes';
import { purifyingCenser } from './purifyingCenser';
import { barrierSiphonSeal } from './barrierSiphonSeal';
import { returningPulseLantern } from './returningPulseLantern';
import { impactCatcherJar } from './impactCatcherJar';
import { retreatingCraneFigurine } from './retreatingCraneFigurine';
import { purgingNeedleCase } from './purgingNeedleCase';
import { concordanceLens } from './concordanceLens';
import { rallyStandard } from './rallyStandard';
import { mercyBell } from './mercyBell';
import { siegebreakerHammer } from './siegebreakerHammer';
import { huntersCompass } from './huntersCompass';
import { anchoringTripod } from './anchoringTripod';
import { hookedBronzeKite } from './hookedBronzeKite';
import { lastLightPearl } from './lastLightPearl';
import { resonanceChime } from './resonanceChime';
export const expandedBattleTreasures: BattleTreasureItem[] = [
  ...marchingFistDrum,
  marrowguardGong,
  ...stormsteelRack,
  puppetRelaySpindle,
  ...jadeSeedJar,
  mulchBrazier,
  ...copperStormVane,
  rimeLamp,
  ...turningSunDial,
  moonwellBasin,
  ...coagulatingCup,
  bloodweftBanner,
  ...wardStakes,
  ...purifyingCenser,
  ...barrierSiphonSeal,
  ...returningPulseLantern,
  ...impactCatcherJar,
  ...retreatingCraneFigurine,
  ...purgingNeedleCase,
  ...concordanceLens,
  rallyStandard,
  mercyBell,
  siegebreakerHammer,
  huntersCompass,
  anchoringTripod,
  hookedBronzeKite,
  lastLightPearl,
  resonanceChime,
];
export const battleTreasures: BattleTreasureItem[] = [
  ravineCommandSeal,
  outpostSignalLantern,
  beastwardStandard,
  starwatchRelayLens,
  wayfarersRainJar,
  lastLineGong,
  siegefireHammer,
  surveyorsCleansingCenser,
  crimsonDividendTally,
  jadeCanopy,
  fractureBell,
  rainBasin,
  emberTally,
  thornMirror,
  shelterChime,
  ...expandedBattleTreasures,
];
export const battleTreasureMap: Record<string, BattleTreasureItem> = Object.fromEntries(
  battleTreasures.map((item) => [item.name, item]),
);
