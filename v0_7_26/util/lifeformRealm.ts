import type { LifeFlourishingState, LifeformRealmStep, StoredFigment } from '../types/breakthrough';
import { type Realm, type RealmProgress } from '../types/realm';
import { tier1 } from '../data/life/forms/tier1/tier1';
import { tier2 } from '../data/life/forms/tier2/tier2';
import { tier3 } from '../data/life/forms/tier3/tier3';
import { getActiveFigment } from './firmamentGates';

/**
 * Lifeform realm is always Life Flourishing. The step is derived from the
 * figment's highest-tier species: tier 1 = Early, tier 2 = Middle, tier 3 =
 * Late. This is what's used for INNER-WORLD combat (incursions + expand).
 * When the lifeform is manifested in the outer world, the manifestation
 * companion still reads player realm.
 */

const TIER_1_NAMES = new Set(tier1.map((f) => f.species));
const TIER_2_NAMES = new Set(tier2.map((f) => f.species));
const TIER_3_NAMES = new Set(tier3.map((f) => f.species));

const speciesTier = (species: string | undefined): 1 | 2 | 3 | 0 => {
  if (!species) return 0;
  if (TIER_3_NAMES.has(species)) return 3;
  if (TIER_2_NAMES.has(species)) return 2;
  if (TIER_1_NAMES.has(species)) return 1;
  return 0;
};

const highestSpeciesTier = (
  primarySpecies: string | undefined,
  secondarySpecies?: string,
): 1 | 2 | 3 => {
  const a = speciesTier(primarySpecies);
  const b = speciesTier(secondarySpecies);
  const max = Math.max(a, b);
  if (max >= 3) return 3;
  if (max >= 2) return 2;
  return 1;
};

const TIER_TO_STEP: Record<1 | 2 | 3, LifeformRealmStep> = {
  1: 0, // Early
  2: 1, // Middle
  3: 2, // Late
};

const STEP_TO_PROGRESS: Record<LifeformRealmStep, RealmProgress> = {
  0: 'Early',
  1: 'Middle',
  2: 'Late',
};

/** Realm + step for a specific figment (used for the manifested main combatant). */
export const getLifeformRealmForSpecies = (
  species: string,
  companionSpecies?: string,
): { realm: Realm; step: LifeformRealmStep } => {
  const step = TIER_TO_STEP[highestSpeciesTier(species, companionSpecies)];
  return { realm: 'lifeFlourishing', step };
};

/** Realm + step for a specific figment (used for the manifested main combatant). */
export const getLifeformRealmForFigment = (
  figment: StoredFigment | undefined,
): { realm: Realm; step: LifeformRealmStep } =>
  getLifeformRealmForSpecies(figment?.primarySpecies ?? '', figment?.secondarySpecies);

/** Realm progress for a specific figment. */
export const getLifeformRealmProgressForFigment = (
  figment: StoredFigment | undefined,
): RealmProgress => STEP_TO_PROGRESS[getLifeformRealmForFigment(figment).step];

/** Realm progress used by combat for a species, optionally paired with another species. */
export const getLifeformRealmProgressForSpecies = (
  species: string,
  companionSpecies?: string,
): RealmProgress =>
  STEP_TO_PROGRESS[getLifeformRealmForSpecies(species, companionSpecies).step];

export const getLifeformRealm = (
  lf: LifeFlourishingState | undefined,
): { realm: Realm; step: LifeformRealmStep } => getLifeformRealmForFigment(getActiveFigment(lf));

export const getLifeformRealmProgress = (
  lf: LifeFlourishingState | undefined,
): RealmProgress => STEP_TO_PROGRESS[getLifeformRealm(lf).step];
