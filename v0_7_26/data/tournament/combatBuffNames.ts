// Single source of truth for the buff/resource names the combat commentary detects. Every
// value here is read from the real technique/buff definition (`bloodCorruption.name`), never a
// hand-typed string, so if a buff is ever renamed the announcer keeps pointing at the right
// thing. Buffs that are defined inline inside a technique (no exported object) expose an
// exported name constant at their definition site instead; those are imported here too.

import {
  bloodCorruption,
  bloodReservoir,
  bloodReinforcement,
  lifeforceCorruption,
} from '../techniques/blood/blood';
import { bloodEcho } from '../techniques/blood/bloodEcho';
import { profaneVitality } from '../techniques/blood/2/profaneVitality';
import { scarletEngorgement } from '../techniques/blood/5/scarletEngorgement';
import { visceralFury } from '../techniques/blood/6/visceralFury';
import { ritualOfWounding } from '../techniques/blood/2/ritualOfWounding';
import { ritualOfDestruction } from '../techniques/blood/4/ritualOfDestruction';
import { ritualOfRegeneration } from '../techniques/blood/3/ritualOfRegeneration';
import { ritualOfDeflection } from '../techniques/blood/5/ritualOfDeflection';
import { ritualOfEvisceration } from '../techniques/blood/6/ritualOfEviseration';

import { momentum } from '../techniques/fist/3/spinningKick';
import { goldenAura } from '../techniques/fist/goldenAura';
import { deadlyFocus } from '../techniques/fist/deadlyFocus';
import { transcendentFocus } from '../techniques/fist/transcendentFocus';
import { unstoppableMomentumName } from '../techniques/fist/6/tornadoKick';
import { trueStrikeName } from '../techniques/fist/5/targetPressurepoint';
import { focusedEnergyName } from '../techniques/fist/spirit/focusEnergy';
import { innerWoundName } from '../techniques/fist/2/focusBlast';
import { realitySplitter } from '../techniques/fist/4/realitySplitter';
import { crashingMountain } from '../techniques/fist/2/crashingMountain';
import { goldenSeInfusionBuff } from '../techniques/fist/goldenSeInfusionBuff';
import { turtleInfusion } from '../techniques/fist/4/turtleInfusion';
import { phoenixInfusion } from '../techniques/fist/3/phoenixInfusion';
import { stabilisedInfusion } from '../techniques/fist/stabilisedInfusion';
import { dragonInfusion } from '../techniques/fist/3/dragonInfusion';
import { tigerInfusion } from '../techniques/fist/6/tigerInfusion';

import { metalShard } from '../techniques/weapon/weapon';
import { weakpoint } from '../techniques/weapon/1/createWeakpoint';
import { stormOfBladesName, stormOfPuppetsName } from '../techniques/weapon/4/stormOfSteel';
import { crackedBladeName } from '../techniques/weapon/1/hammerFoe';
import { temperedArsenal } from '../techniques/weapon/6/temperedArsenal';
import { livingMetalShell } from '../techniques/weapon/5/livingMetalShell';
import { forgeBolsteringShield } from '../techniques/weapon/6/forgeBolsteringShield';
import { enforcedRepulsionName } from '../techniques/weapon/6/enforceRepulsion';
import { enchantEdge } from '../techniques/weapon/3/enchantEdge';
import { runedEnhancement } from '../techniques/weapon/4/runedEnhancement';
import { vorpalFlux } from '../techniques/weapon/5/vorpalFlux';

import {
  clouds,
  frozenStormBuff,
  frostbiteDebuff,
  thunderAspectName,
  blizzardAspectName,
} from '../techniques/cloud/cloud';
import { stormAscension } from '../techniques/cloud/spirit/6/stormAscension';
import { stormfront } from '../techniques/cloud/spirit/stormfront';
import { stormSeed } from '../techniques/cloud/6/stormSeed';
import { galeShroud } from '../techniques/cloud/2/galeShroud';
import { slipstream } from '../techniques/cloud/4/slipstream';
import { suppressingGale } from '../techniques/cloud/2/suppressingGale';
import { risingGale } from '../techniques/cloud/3/risingGale';
import { bitterCold } from '../techniques/cloud/5/bitterCold';
import { crushingDownpour } from '../techniques/cloud/3/crushingDownpour';

import {
  sunlight,
  moonlight,
  eternalSunlight,
  eternalMoonlight,
  solarAttunement,
  lunarAttunement,
  moonScorched,
  meteor,
  frozenStars,
  moonchill,
  sunfury,
} from '../techniques/celestial/celestial';
import { twilightSunBuff, twilightMoonBuff } from '../techniques/celestial/3/twilightFlare';
import { harmonicAttunement } from '../techniques/celestial/5/harmonicAttunement';
import { harmonicAlignment } from '../techniques/celestial/6/harmonicAlignment';
import { stellarAttunement } from '../techniques/celestial/spirit/stellarAttunement';
import { twistingHeavens } from '../techniques/celestial/6/twistingHeavens';
import { guardianStar } from '../techniques/celestial/3/guardianStar';
import { solarBlazeName } from '../techniques/celestial/5/sunBlast';
import { lunarVulnerabilityName } from '../techniques/celestial/5/moonBlast';
import { solarSearingName } from '../techniques/celestial/1/searingLance';
import { solarBlisterName } from '../techniques/celestial/4/solarFlare';

import {
  fragrantBlossom,
  razorBlossom,
  ironBlossom,
  radiantBlossom,
  toxicBlossom,
  witheringBlossom,
  sovereignBlossom,
  fatalFlora,
  fatalFloraRazor,
  fatalFloraIron,
  fatalFloraRadiant,
  fatalFloraToxic,
  fatalFloraWithering,
  fatalFloraSovereign,
  festeringToxicityName,
} from '../techniques/blossom/blossom';
import { floweringSpores } from '../techniques/blossom/spirit/floweringSpores';
import { sporePropagation, sporeInfestationName } from '../techniques/blossom/6/sporePropagation';
import { viciousBloom } from '../techniques/blossom/5/viciousBloom';
import { serratedBlossom } from '../techniques/blossom/4/serratedTransmutation';
import { fungalHeart } from '../techniques/blossom/spirit/6/droplet/fungalHeart';
import { evergrowthMeadow } from '../techniques/blossom/6/evergrowthMeadow';
import { eternalGarden } from '../techniques/blossom/spirit/eternalGarden';
import { bloomSeed } from '../techniques/blossom/4/bloomSeed';
import { rampantRose } from '../techniques/blossom/6/seedRampantRose';
import { razorRose } from '../techniques/blossom/2/seedRazorRose';

/** Every single-buff name the detection matches on, resolved from the real definitions. */
export const BUFF = {
  // blood
  bloodCorruption: bloodCorruption.name,
  bloodReservoir: bloodReservoir.name,
  lifeforceCorruption: lifeforceCorruption.name,
  bloodReinforcement: bloodReinforcement.name,
  bloodEcho: bloodEcho.name,
  profaneVitality: profaneVitality.name,
  scarletEngorgement: scarletEngorgement.name,
  visceralFury: visceralFury.name,
  // fist
  momentum: momentum.name,
  goldenAura: goldenAura.name,
  deadlyFocus: deadlyFocus.name,
  transcendentFocus: transcendentFocus.name,
  unstoppableMomentum: unstoppableMomentumName,
  trueStrike: trueStrikeName,
  focusedEnergy: focusedEnergyName,
  innerWound: innerWoundName,
  realitySplitter: realitySplitter.name,
  crashingMountain: crashingMountain.name,
  // weapon
  metalShard: metalShard.name,
  weakpoint: weakpoint.name,
  stormOfBlades: stormOfBladesName,
  stormOfPuppets: stormOfPuppetsName,
  crackedBlade: crackedBladeName,
  temperedArsenal: temperedArsenal.name,
  livingMetalShell: livingMetalShell.name,
  bolsteringShield: forgeBolsteringShield.name,
  enforcedRepulsion: enforcedRepulsionName,
  enchantEdge: enchantEdge.name,
  runedEnhancement: runedEnhancement.name,
  vorpalFlux: vorpalFlux.name,
  // cloud
  clouds: clouds.name,
  thunder: thunderAspectName,
  blizzard: blizzardAspectName,
  frozenStorm: frozenStormBuff.name,
  frostbite: frostbiteDebuff.name,
  stormAscension: stormAscension.name,
  stormfront: stormfront.name,
  stormSeed: stormSeed.name,
  galeShroud: galeShroud.name,
  slipstream: slipstream.name,
  suppressingGale: suppressingGale.name,
  risingGale: risingGale.name,
  bitterCold: bitterCold.name,
  crushingDownpour: crushingDownpour.name,
  // celestial
  sunlight: sunlight.name,
  moonlight: moonlight.name,
  eternalSunlight: eternalSunlight.name,
  eternalMoonlight: eternalMoonlight.name,
  solarAttunement: solarAttunement.name,
  lunarAttunement: lunarAttunement.name,
  stellarAttunement: stellarAttunement.name,
  moonScorched: moonScorched.name,
  meteor: meteor.name,
  frozenStars: frozenStars.name,
  moonchill: moonchill.name,
  sunfury: sunfury.name,
  solarBlaze: solarBlazeName,
  lunarVulnerability: lunarVulnerabilityName,
  solarSearing: solarSearingName,
  solarBlister: solarBlisterName,
  twilightSun: twilightSunBuff.name,
  twilightMoon: twilightMoonBuff.name,
  harmonicAttunement: harmonicAttunement.name,
  harmonicAlignment: harmonicAlignment.name,
  twistingHeavens: twistingHeavens.name,
  guardianStar: guardianStar.name,
  // blossom
  floweringSpores: floweringSpores.name,
  sporePropagation: sporePropagation.name,
  sporeInfestation: sporeInfestationName,
  festeringToxicity: festeringToxicityName,
  viciousBloom: viciousBloom.name,
  serratedBlossom: serratedBlossom.name,
  fungalHeart: fungalHeart.name,
  evergrowthMeadow: evergrowthMeadow.name,
  eternalGarden: eternalGarden.name,
  bloomSeed: bloomSeed.name,
  rampantRoseSeed: rampantRose.name,
  razorRoseSeed: razorRose.name,
};

/** Blood rites: two or more running at once is the ritualist state. */
export const RITUAL_NAMES = [
  ritualOfWounding.name,
  ritualOfDestruction.name,
  ritualOfRegeneration.name,
  ritualOfDeflection.name,
  ritualOfEvisceration.name,
];

/** Fist infusions: any active one is the "infused" state. */
export const INFUSION_NAMES = [
  goldenSeInfusionBuff.name,
  turtleInfusion.name,
  phoenixInfusion.name,
  stabilisedInfusion.name,
  dragonInfusion.name,
  tigerInfusion.name,
];

/** The seven cultivated Blossoms, used to read the largest bloom on the field. */
export const BLOSSOM_NAMES = [
  fragrantBlossom.name,
  razorBlossom.name,
  ironBlossom.name,
  radiantBlossom.name,
  toxicBlossom.name,
  witheringBlossom.name,
  sovereignBlossom.name,
];

/** The base Fatal Flora and its six attuned forms; several at once locks the garden in bloom. */
export const FATAL_FLORA_NAMES = [
  fatalFlora.name,
  fatalFloraRazor.name,
  fatalFloraIron.name,
  fatalFloraRadiant.name,
  fatalFloraToxic.name,
  fatalFloraWithering.name,
  fatalFloraSovereign.name,
];

// Open name-substring families: each covers a whole species/tier group whose members are not a
// single exported object (fungal species, fist stances, unstable puppets, tiered sealed
// meridians), so the detection matches on the shared name fragment rather than an exact name.
export const FUNGAL_MARKER = 'Fungal';
export const STANCE_MARKER = 'Stance';
export const UNSTABLE_MARKER = 'Unstable';
export const SEALED_MERIDIAN_MARKER = 'Sealed Meridian';
