import Prando from 'prando';
import type { BattleArtLoadout, SectBattleBuild } from '../types/battle';
import type { BattleArtType } from '../types/battleArt';
import type { SectRank, SectTechniqueSchool } from '../types/sect';
import { advancingPalm } from '../data/battleArts/fist/warCadence/advancingPalm';
import { meridianSealingPalm } from '../data/battleArts/fist/goldenMarrow/meridianSealingPalm';
import { guardBreakingFist } from '../data/battleArts/fist/warCadence/specials/guardBreakingFist';
import { guardiansOath } from '../data/battleArts/fist/goldenMarrow/specials/guardiansOath';
import { goldenBeastDescent } from '../data/battleArts/fist/finisher/goldenBeastDescent';
import { goldenGuardian } from '../data/battleArts/fist/finisher/goldenGuardian';
import { sacrificialRend } from '../data/battleArts/blood/vitalReserve/sacrificialRend';
import { corruptingCut } from '../data/battleArts/blood/crimsonBurden/corruptingCut';
import { purgingLance } from '../data/battleArts/blood/vitalReserve/specials/purgingLance';
import { coagulatingMend } from '../data/battleArts/blood/crimsonBurden/specials/coagulatingMend';
import { crimsonApotheosis } from '../data/battleArts/blood/finisher/crimsonApotheosis';
import { scarletCitadel } from '../data/battleArts/blood/finisher/scarletCitadel';
import { nourishingPetals } from '../data/battleArts/blossom/bloomSap/nourishingPetals';
import { sporeBearingThorn } from '../data/battleArts/blossom/graveMulch/sporeBearingThorn';
import { fullBloom } from '../data/battleArts/blossom/bloomSap/specials/fullBloom';
import { blightColony } from '../data/battleArts/blossom/graveMulch/specials/blightColony';
import { returningSpring } from '../data/battleArts/blossom/finisher/returningSpring';
import { spreadingHost } from '../data/battleArts/blossom/finisher/spreadingHost';
import { gatheringSquall } from '../data/battleArts/cloud/stormCanopy/gatheringSquall';
import { frostShard } from '../data/battleArts/cloud/hoarfrost/frostShard';
import { chainLightning } from '../data/battleArts/cloud/stormCanopy/specials/chainLightning';
import { glacialCrush } from '../data/battleArts/cloud/hoarfrost/specials/glacialCrush';
import { thunderhead } from '../data/battleArts/cloud/finisher/thunderhead';
import { whiteout } from '../data/battleArts/cloud/finisher/whiteout';
import { guidingSword } from '../data/battleArts/weapon/edgeDirectives/guidingSword';
import { hammerOrder } from '../data/battleArts/weapon/puppetWrits/hammerOrder';
import { swordConvergence } from '../data/battleArts/weapon/edgeDirectives/specials/swordConvergence';
import { bastionCommand } from '../data/battleArts/weapon/puppetWrits/specials/bastionCommand';
import { dominionOfSteel } from '../data/battleArts/weapon/finisher/dominionOfSteel';
import { adamantShell } from '../data/battleArts/weapon/finisher/adamantShell';
import { sunweavingRay } from '../data/battleArts/celestial/solarCrown/sunweavingRay';
import { nightweavingRay } from '../data/battleArts/celestial/lunarShroud/nightweavingRay';
import { solarLance } from '../data/battleArts/celestial/solarCrown/specials/solarLance';
import { moonMirror } from '../data/battleArts/celestial/lunarShroud/specials/moonMirror';
import { daystarAscension } from '../data/battleArts/celestial/finisher/daystarAscension';
import { eclipseDominion } from '../data/battleArts/celestial/finisher/eclipseDominion';
import { soaringLeap } from '../data/battleArts/none/utility/soaringLeap';
import { guardingBreath } from '../data/battleArts/none/utility/guardingBreath';
import { cleansingBreath } from '../data/battleArts/none/utility/cleansingBreath';
import { disruptingThrow } from '../data/battleArts/none/utility/disruptingThrow';
import { retreatingStep } from '../data/battleArts/none/utility/retreatingStep';
import { fieldDressing } from '../data/battleArts/none/utility/fieldDressing';
import { lastBreath } from '../data/battleArts/none/lifesaving/lastBreath';
import { desperateEvasion } from '../data/battleArts/none/lifesaving/desperateEvasion';

/** One complete, authored archetype per Martial in the six sect schools. */
export const sectBattleBuilds: Record<SectTechniqueSchool, readonly SectBattleBuild[]> = {
  fist: [
    {
      name: 'Mountain Gate Breaker',
      arts: {
        martial: advancingPalm,
        special: guardBreakingFist,
        utility: soaringLeap,
        finisher: goldenBeastDescent,
        lifesaving: lastBreath,
      },
    },
    {
      name: 'Oath of the Golden Wall',
      arts: {
        martial: meridianSealingPalm,
        special: guardiansOath,
        utility: guardingBreath,
        finisher: goldenGuardian,
        lifesaving: lastBreath,
      },
    },
  ],
  blood: [
    {
      name: 'Red River Spear',
      arts: {
        martial: sacrificialRend,
        special: purgingLance,
        utility: fieldDressing,
        finisher: crimsonApotheosis,
        lifesaving: lastBreath,
      },
    },
    {
      name: 'Crimson Debt Keeper',
      arts: {
        martial: corruptingCut,
        special: coagulatingMend,
        utility: guardingBreath,
        finisher: scarletCitadel,
        lifesaving: lastBreath,
      },
    },
  ],
  blossom: [
    {
      name: 'Spring Beneath the Snow',
      arts: {
        martial: nourishingPetals,
        special: fullBloom,
        utility: cleansingBreath,
        finisher: returningSpring,
        lifesaving: desperateEvasion,
      },
    },
    {
      name: 'Keeper of the Rotting Grove',
      arts: {
        martial: sporeBearingThorn,
        special: blightColony,
        utility: retreatingStep,
        finisher: spreadingHost,
        lifesaving: desperateEvasion,
      },
    },
  ],
  cloud: [
    {
      name: 'Thunder Across Nine Peaks',
      arts: {
        martial: gatheringSquall,
        special: chainLightning,
        utility: disruptingThrow,
        finisher: thunderhead,
        lifesaving: desperateEvasion,
      },
    },
    {
      name: 'Winter Locks the Pass',
      arts: {
        martial: frostShard,
        special: glacialCrush,
        utility: retreatingStep,
        finisher: whiteout,
        lifesaving: desperateEvasion,
      },
    },
  ],
  weapon: [
    {
      name: 'Court of Returning Blades',
      arts: {
        martial: guidingSword,
        special: swordConvergence,
        utility: disruptingThrow,
        finisher: dominionOfSteel,
        lifesaving: desperateEvasion,
      },
    },
    {
      name: 'Iron Sentinel Covenant',
      arts: {
        martial: hammerOrder,
        special: bastionCommand,
        utility: fieldDressing,
        finisher: adamantShell,
        lifesaving: lastBreath,
      },
    },
  ],
  celestial: [
    {
      name: 'Spear of the First Dawn',
      arts: {
        martial: sunweavingRay,
        special: solarLance,
        utility: disruptingThrow,
        finisher: daystarAscension,
        lifesaving: desperateEvasion,
      },
    },
    {
      name: 'Moon Behind Closed Gates',
      arts: {
        martial: nightweavingRay,
        special: moonMirror,
        utility: cleansingBreath,
        finisher: eclipseDominion,
        lifesaving: lastBreath,
      },
    },
  ],
};

export function getSectBattleBuild(school: SectTechniqueSchool, name: string): SectBattleBuild {
  const builds = sectBattleBuilds[school];
  return builds[new Prando(`sect-battle-build:${school}:${name}`).nextInt(0, builds.length - 1)];
}

/** Rank permits advanced arts. A stable identity determines which ones an NPC has learned. */
export function sectBattleSlots(rank: SectRank, identity: string): BattleArtType[] {
  const slots: BattleArtType[] = ['martial', 'special', 'utility'];
  if (rank === 'elder') return [...slots, 'lifesaving', 'finisher'];
  if (rank !== 'coreDisciple') return slots;
  const learned = new Prando(`sect-battle-slots:${identity}`).next();
  // Core: 60% neither, 25% Lifesaving, 10% Finisher, 5% both.
  if (learned < 0.6) return slots;
  if (learned < 0.85) slots.push('lifesaving');
  else if (learned < 0.95) slots.push('finisher');
  else slots.push('lifesaving', 'finisher');
  return slots;
}

/** Locked arts are absent from the equipped loadout, including in previews and saves. */
export function sectBattleLoadout(
  build: { arts: BattleArtLoadout },
  rank: SectRank,
  identity = build.arts.martial.name,
): BattleArtLoadout {
  const slots = sectBattleSlots(rank, identity);
  return {
    martial: build.arts.martial,
    ...(build.arts.special ? { special: build.arts.special } : {}),
    ...(build.arts.utility ? { utility: build.arts.utility } : {}),
    ...(slots.includes('lifesaving') && build.arts.lifesaving
      ? { lifesaving: build.arts.lifesaving }
      : {}),
    ...(slots.includes('finisher') && build.arts.finisher
      ? { finisher: build.arts.finisher }
      : {}),
  };
}
