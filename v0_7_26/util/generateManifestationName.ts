import Prando from 'prando';
import { splitSpeciesName } from './generateName';

/**
 * Soft, gender-neutral given-name syllables. Used as the first syllable of a
 * given name and (when compounded) the second too.
 */
const GIVEN_SYLLABLES = [
  'Lin',
  'Ye',
  'Mo',
  'Ren',
  'Yi',
  'An',
  'Bei',
  'Cai',
  'Du',
  'Fang',
  'Hua',
  'Jun',
  'Kai',
  'Liu',
  'Mei',
  'Ning',
  'Qiu',
  'Rou',
  'Shen',
  'Tao',
  'Wen',
  'Xue',
  'Yao',
  'Zhu',
  'Ji',
  'Ke',
  'Lu',
  'Nai',
  'Pei',
  'Ru',
  'Si',
  'Tian',
  'Wei',
  'Xi',
  'Yan',
  'Zhi',
];

/**
 * Family-style syllables. Grounded, heavier sounds so they read as surnames
 * rather than as another given-name fragment.
 */
const SURNAME_SYLLABLES = [
  'Han',
  'Su',
  'Lan',
  'Wu',
  'Chen',
  'Bai',
  'Hei',
  'Nan',
  'Dong',
  'Jin',
  'He',
  'Tang',
  'Song',
  'Mu',
  'Gao',
  'Long',
  'Shao',
  'Feng',
  'Yun',
  'Qi',
  'Min',
  'Po',
  'Sai',
  'Lou',
  'Zhao',
  'Cui',
  'Hong',
  'Xia',
  'Yue',
  'Zang',
];

/**
 * Short epithets used by the "{name} the {Epithet}" template. Kept terse and
 * evocative so the resulting name feels like a title, not a sentence.
 */
const EPITHETS = [
  'Unbound',
  'Quiet',
  'Wandering',
  'Hollow',
  'Bright',
  'Lonely',
  'Patient',
  'Wakeful',
  'Hidden',
  'Gentle',
  'Restless',
  'Soft-Footed',
  'Listening',
  'Wayfarer',
  'Late-Born',
  'First-Light',
  'Half-Spoken',
  'Many-Named',
  'Untrodden',
  'Long-Watching',
];

function pick<T>(pool: readonly T[], rng: Prando): T {
  return pool[rng.nextInt(0, pool.length - 1)];
}

function pickUnique<T>(pool: readonly T[], rng: Prando, already: T): T {
  if (pool.length <= 1) return already;
  let next = pick(pool, rng);
  let safety = 6;
  while (next === already && safety-- > 0) {
    next = pick(pool, rng);
  }
  return next;
}

function capitalise(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

/**
 * Generate a manifestation name from a seeded combination of player and
 * species data. Deterministic for a given save: re-running with the same
 * inputs produces the same name.
 *
 * Species names are never used wholesale. Instead, the same split logic that
 * powers {@link generateLifeformName} extracts fragments: the first part of
 * the primary species (e.g. "Split" from "Splitgui") and the second part of
 * the secondary species (e.g. "ling" from "Fateling"). These fragments are
 * treated as syllables and slotted into the same shapes as the curated
 * syllable pools, so a manifestation's heritage shows up as a hint of sound
 * inside an otherwise person-like name.
 *
 * Output is one of several templates, chosen by the seeded RNG. Examples:
 *   - "Lin Han"          (given + surname, no species)
 *   - "Lin-Yi Han"       (compound given + surname)
 *   - "Lin Suling"       (given + surname-with-species-suffix)
 *   - "Splityi Han"      (primary fragment leading the given name)
 *   - "Linling"          (given fused with species ending)
 *   - "Lin the Unbound"  (given + epithet)
 *
 * No gender is implied by any pool: every entry is gender-neutral.
 */
export function generateManifestationName(args: {
  playerName: string;
  primarySpecies: string;
  secondarySpecies: string;
  birthYear: number;
  birthMonth: number;
}): string {
  const seed = [
    args.playerName,
    args.primarySpecies,
    args.secondarySpecies,
    String(args.birthYear),
    String(args.birthMonth),
  ].join('|');
  const rng = new Prando(seed);

  // Fragments derived the same way generateLifeformName slices a species:
  // primary contributes its head, secondary contributes its tail.
  const [rawPrimaryHead] = splitSpeciesName(args.primarySpecies || '');
  const [, rawSecondaryTail] = splitSpeciesName(args.secondarySpecies || '');
  const primaryHead = capitalise(rawPrimaryHead);
  const secondaryTail = (rawSecondaryTail || '').toLowerCase();
  // If a fragment is missing (empty species, single-syllable species), skip
  // species-flavoured templates so we never emit a malformed name.
  const hasFragments = primaryHead.length > 0 && secondaryTail.length > 0;

  const template = rng.nextInt(0, 99);
  const given1 = pick(GIVEN_SYLLABLES, rng);

  // Weights balanced so plain syllabic names dominate, with species-fragment
  // shapes accounting for roughly a third of outputs and the epithet form rare.
  if (template < 22) {
    // Given + surname
    return `${given1} ${pick(SURNAME_SYLLABLES, rng)}`;
  }

  if (template < 37) {
    // Compound given + surname
    const given2 = pickUnique(GIVEN_SYLLABLES, rng, given1);
    return `${given1}${given2.toLowerCase()} ${pick(SURNAME_SYLLABLES, rng)}`;
  }

  if (template < 50) {
    // Given + compound surname
    const surn1 = pick(SURNAME_SYLLABLES, rng);
    const surn2 = pickUnique(SURNAME_SYLLABLES, rng, surn1);
    return `${given1} ${surn1}${surn2.toLowerCase()}`;
  }

  if (template < 58) {
    // Mononym: two fused syllables
    const given2 = pickUnique(GIVEN_SYLLABLES, rng, given1);
    return `${given1}${given2.toLowerCase()}`;
  }

  if (template < 64) {
    // Hyphenated mononym
    const given2 = pickUnique(GIVEN_SYLLABLES, rng, given1);
    return `${given1}-${given2}`;
  }

  // Species-fragment templates. Each uses ONE fragment as a syllable rather
  // than emitting the full derived species word.
  if (hasFragments) {
    if (template < 75) {
      // Given + surname suffixed with species tail
      return `${given1} ${pick(SURNAME_SYLLABLES, rng)}${secondaryTail}`;
    }

    if (template < 83) {
      // Primary fragment leads the given name, plus a plain surname
      const given2 = pick(GIVEN_SYLLABLES, rng);
      return `${primaryHead}${given2.toLowerCase()} ${pick(SURNAME_SYLLABLES, rng)}`;
    }

    if (template < 90) {
      // Given fused with the species tail into a mononym
      return `${given1}${secondaryTail}`;
    }

    if (template < 94) {
      // Hyphenated mix of primary head and secondary tail
      return `${primaryHead}-${capitalise(secondaryTail)}`;
    }
  } else if (template < 94) {
    // No usable fragments: fall back to a plain two-part name.
    return `${given1} ${pick(SURNAME_SYLLABLES, rng)}`;
  }

  // Given + epithet
  return `${given1} the ${pick(EPITHETS, rng)}`;
}
