import { sectMonsterBuffs } from './monster/sectMonsterBuffs';
import { eclipseDominionBuff } from './celestial/finisher/eclipseDominion';
import { daystarAscensionBuff } from './celestial/finisher/daystarAscension';
import { dominionOfSteelBuff } from './weapon/finisher/dominionOfSteel';
import { returningSpringBuff } from './blossom/finisher/returningSpring';
import { scarletCitadelBuff } from './blood/finisher/scarletCitadel';
import { crimsonApotheosisBuff } from './blood/finisher/crimsonApotheosis';
import type { BattleBuff } from '../../types/battleArt';
import { crimsonBurden } from './blood/crimsonBurden/crimsonBurden';
import { bloodforgeMantleBuff } from './blood/crimsonBurden/specials/bloodforgeMantle';
import { bloodforgedStrength } from './blood/sharedBuffs/bloodforgedStrength';
import { vitalReserve } from './blood/vitalReserve/vitalReserve';
import { bloodFrenzyBuff } from './blood/vitalReserve/specials/bloodFrenzy';
import { bloomSap } from './blossom/bloomSap/bloomSap';
import { spreadingHostBuff } from './blossom/finisher/spreadingHost';
import { graveMulch } from './blossom/graveMulch/graveMulch';
import { moonseal } from './celestial/buffs/moonseal';
import { sunbrand } from './celestial/buffs/sunbrand';
import { lunarShroud } from './celestial/lunarShroud/lunarShroud';
import { lunarWeight } from './celestial/lunarShroud/specials/nightfall';
import { moonMirrorBuff } from './celestial/lunarShroud/specials/moonMirror';
import { solarCrown } from './celestial/solarCrown/solarCrown';
import { hoarfrost } from './cloud/hoarfrost/hoarfrost';
import { glacialCrushBuff } from './cloud/hoarfrost/specials/glacialCrush';
import { frostbite } from './cloud/sharedBuffs/frostbite';
import { stormMantle } from './cloud/sharedBuffs/stormMantle';
import { stormCanopy } from './cloud/stormCanopy/stormCanopy';
import { ruptureScript } from './enlightenment/ruptureScript/ruptureScript';
import { shelterScript } from './enlightenment/shelterScript/shelterScript';
import {
  empowermentScript,
  guidingFocus,
} from './enlightenment/empowermentScript/empowermentScript';
import { inscriptionBuffs } from './enlightenment/inscriptions';
import { grandScriptureInscription } from './enlightenment/finisher/grandScriptureRelease';
import { sanctuaryInscription } from './enlightenment/finisher/sanctuaryScripture';
import { fateBuffs } from './fate/fateBuffs';
import { goldenGuardianBuff } from './fist/finisher/goldenGuardian';
import { goldenMarrow } from './fist/goldenMarrow/goldenMarrow';
import { goldenReprisalBuff } from './fist/goldenMarrow/specials/goldenReprisal';
import { guardiansOathBuff } from './fist/goldenMarrow/specials/guardiansOath';
import { brokenGuard } from './fist/warCadence/specials/guardBreakingFist';
import { warCadence } from './fist/warCadence/warCadence';
import { facetEchoes } from './illusion/facetEchoes/facetEchoes';
import { resonantPrism } from './illusion/resonantPrism/resonantPrism';
import { echoedIntentBuff } from './illusion/resonantPrism/specials/echoedIntent';
import { veiledResolve } from './illusion/veilFolds/veiledNeedle';
import { refugeEcho } from './illusion/veilFolds/specials/layeredRefuge';
import { resonantFlow } from './illusion/resonantPrism/specials/resonantDouble';
import { mirrorFocus } from './illusion/resonantPrism/reflectingTouch';
import { veilFolds } from './illusion/veilFolds/veilFolds';
import { venomBurstStatus } from './monster/buffs/venomBurst';
import { feralDrive } from './monster/feralDrive/feralDrive';
import { huntingCryBuff, hunted } from './monster/finisher/huntingCry';
import { hardenedHideBuff } from './monster/hardenedHide';
import { quarryScent } from './monster/quarryScent/quarryScent';
import { finalDetonationStatus } from './none/buffs/finalDetonation';
import { edgeDirectives } from './weapon/edgeDirectives/edgeDirectives';
import { adamantShellBuff } from './weapon/finisher/adamantShell';
import { puppetWrits } from './weapon/puppetWrits/puppetWrits';
import { furnaceCommandBuff } from './weapon/puppetWrits/specials/furnaceCommand';

export const battleBuffs: BattleBuff[] = [
  eclipseDominionBuff,
  daystarAscensionBuff,
  dominionOfSteelBuff,
  returningSpringBuff,
  scarletCitadelBuff,
  crimsonApotheosisBuff,
  sunbrand,
  moonseal,
  crimsonBurden,
  bloodforgeMantleBuff,
  bloodforgedStrength,
  vitalReserve,
  bloodFrenzyBuff,
  bloomSap,
  spreadingHostBuff,
  graveMulch,
  lunarShroud,
  lunarWeight,
  moonMirrorBuff,
  solarCrown,
  hoarfrost,
  glacialCrushBuff,
  frostbite,
  stormMantle,
  stormCanopy,
  ruptureScript,
  shelterScript,
  empowermentScript,
  guidingFocus,
  ...inscriptionBuffs,
  grandScriptureInscription,
  sanctuaryInscription,
  ...fateBuffs,
  goldenGuardianBuff,
  goldenMarrow,
  goldenReprisalBuff,
  guardiansOathBuff,
  brokenGuard,
  warCadence,
  facetEchoes,
  resonantPrism,
  mirrorFocus,
  refugeEcho,
  veiledResolve,
  echoedIntentBuff,
  resonantFlow,
  veilFolds,
  venomBurstStatus,
  feralDrive,
  huntingCryBuff,
  hunted,
  hardenedHideBuff,
  quarryScent,
  ...sectMonsterBuffs,
  finalDetonationStatus,
  edgeDirectives,
  adamantShellBuff,
  puppetWrits,
  furnaceCommandBuff,
];

export const battleStackingBuffs = battleBuffs.filter((buff) => buff.canStack);

export const battleBuffMap = battleBuffs.reduce<Record<string, BattleBuff>>((map, buff) => {
  map[buff.name] = buff;
  return map;
}, {});
