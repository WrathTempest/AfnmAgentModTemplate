import type { HarmonyStatTable, RecipeHarmonyType } from '../types/crafting';
import { realms, type Realm } from '../types/realm';
import {
  expectedDefensePerSkin,
  expectedPowerPerMuscle,
  expectedArtefactPowerPerMeridian,
} from '../types/stat';
import { scaled, scaledHealth, flat, HARMONY_STAT_K, thresholded } from '../util/harmonyStat';
import { getExpectedCharisma } from '../util/getExpectedCharisma';
import { getMountSpeed } from '../util/getMountSpeed';
import { bonusPoolPerReam } from '../util/bonusPoolPerRealm';

const FORMLESS_MOUNT_SPEED_FRACTION = 0.05;
const getCadenceCharismaBonus = (realm: Realm | 'any', quality: number): number =>
  realm === 'any' ? 0 : Math.round(getExpectedCharisma(realm) * HARMONY_STAT_K * quality);

/** Shared by item calculations and crafting UI; must remain free of React imports. */
export const harmonyStatTables: Record<RecipeHarmonyType, HarmonyStatTable> = {
  forge: {
    clothing: (q, r) => ({ defense: scaled(r, expectedDefensePerSkin, q) }),
    talisman: (q) => ({ protection: flat(2, q) }),
    artefact: (q, r) => ({ power: scaled(r, expectedPowerPerMuscle * 0.3, q) }),
    mount: (q, r) => ({ charisma: flat(3 * realms.findIndex((realm) => realm === r), q) }),
    cauldron: (q) => ({ qiCostReduction: flat(1, q) }),
  },
  alchemical: {
    clothing: (q, r) => ({ power: scaled(r, expectedPowerPerMuscle * 0.3, q) }),
    talisman: (q, r) => ({ maxbarrier: scaledHealth(r, 1, q) }),
    artefact: (q, r) => ({ artefactpower: scaled(r, expectedArtefactPowerPerMeridian, q) }),
    mount: (q, r) => ({ qiAbsorption: flat(2 * realms.findIndex((realm) => realm === r), q) }),
    cauldron: (q, r) => ({
      intensity: flat(150 / (10 - realms.findIndex((realm) => realm === r)), q),
    }),
  },
  inscription: {
    clothing: (q) => ({ barrierMitigation: flat(2, q) }),
    // Crit harmonies supplement a crit build instead of completing one slot by themselves.
    talisman: (q) => ({ critchance: flat(1, q) }),
    artefact: (q) => ({ overheal: flat(2, q) }),
    mount: (q, r) => ({ artefactpower: scaled(r, expectedArtefactPowerPerMeridian, q) }),
    cauldron: (q, r) => ({
      control: flat(100 / (10 - realms.findIndex((realm) => realm === r)), q),
    }),
  },
  resonance: {
    // maxhp is a "flat" stat (like maxbarrier / power) so the realm budget
    // constant is 10x larger than for armor-style stats. Cut it to half of
    // the realm budget so the grant is a deliberate nerf of the raw HP roll
    // while remaining meaningful on the single clothing slot (#8244). The
    // earlier quarter-scale from #8043 read under 5% of an LF HP pool at 15
    // stars, making Spiritual Resonance a wasted pick on armour; half-scale
    // restores parity with the Formless Way maxbarrier (which uses the full
    // realm budget on the same slot) while keeping the grant strictly below
    // the raw realm roll.
    clothing: (q, r) => ({ maxhp: scaledHealth(r, 0.5, q) }),
    talisman: (q, r) => ({ power: scaled(r, expectedPowerPerMuscle * 0.3, q) }),
    artefact: (q) => ({ barrierMitigation: flat(2, q) }),
    mount: (q, r) => ({ masteryPoints: flat(3 * realms.findIndex((realm) => realm === r), q) }),
    cauldron: (q, r) => ({
      maxpool: r === 'any' ? 0 : Math.ceil(bonusPoolPerReam[r].cauldron * 0.05 * q),
    }),
  },
  formless: {
    clothing: (q, r) => ({ maxbarrier: scaledHealth(r, 1, q) }),
    talisman: (q) => ({ critmultiplier: flat(5, q) }),
    artefact: (q) => ({ vitalOverheal: flat(2, q) }),
    mount: (q, r) => ({
      speed: Math.round(
        (r === 'any' ? 0 : getMountSpeed(r, 'Late', 1)) * FORMLESS_MOUNT_SPEED_FRACTION * q,
      ),
    }),
    cauldron: (q) => ({ successChanceBonus: 0.01 * q }),
  },
  enhancingEcho: {
    clothing: (q) => ({ protection: flat(2, q) }),
    talisman: (q) => ({ overheal: flat(2, q) }),
    // Match the talisman cadence so both combat equipment slots value quality equally.
    artefact: (q) => ({ critchance: flat(1, q) }),
    mount: (q, r) => ({ maxhp: scaledHealth(r, 1, q) }),
    cauldron: (q) => ({ critchance: flat(1, q) }),
  },
  eccentricDecree: {
    clothing: (q) => ({ itemEffectiveness: flat(3, q) }),
    talisman: (q, r) => ({ maxhp: scaledHealth(r, 1, q) }),
    artefact: (q) => ({ critmultiplier: flat(5, q) }),
    mount: (q) => ({ itemEffectiveness: flat(3, q) }),
    cauldron: (q) => ({ critmultiplier: flat(5, q) }),
  },
  captivatingCadence: {
    clothing: (q, r) => ({ charisma: getCadenceCharismaBonus(r, q) }),
    talisman: (q, r) => ({ charisma: getCadenceCharismaBonus(r, q) }),
    artefact: (q, r) => ({ charisma: getCadenceCharismaBonus(r, q) }),
    mount: (q, r) => ({ charisma: getCadenceCharismaBonus(r, q) }),
  },
  returningCycle: {
    clothing: thresholded(4, (steps) => ({ maxDroplets: steps })),
    talisman: thresholded(8, (steps) => ({ dropletRegen: steps })),
    artefact: (q) => ({ dropletBoost: flat(2, q) }),
    mount: thresholded(8, (steps) => ({ dropletRegen: steps })),
    cauldron: thresholded(8, (steps) => ({ dropletRegen: steps })),
  },
};
