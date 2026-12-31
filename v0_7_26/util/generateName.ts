import Prando from 'prando';
import { t, tr } from './translation';
import type { Translatable } from '../types/translatable';

// ==================== LIFEFORM NAME GENERATION ====================

/**
 * Check if a character is a vowel
 */
function isVowel(c: string): boolean {
  return 'aeiouAEIOU'.includes(c);
}

/**
 * Find the natural break point in a two-part species name.
 * Species names are ALWAYS composed of exactly 2 parts (e.g., "Split" + "gui" = "Splitgui").
 * This function finds where those two parts meet.
 *
 * The break point is typically:
 * - After a consonant that follows a vowel (end of first syllable)
 * - Before a consonant that starts the second part
 *
 * Examples:
 * - Splitgui -> Split|gui (position 5)
 * - Fateling -> Fate|ling (position 4)
 * - Inkubi -> Ink|ubi (position 3)
 * - Dreamhuan -> Dream|huan (position 5)
 */
function findSpeciesBreakPoint(species: string): number {
  const len = species.length;
  if (len <= 3) return Math.floor(len / 2);

  // Helper: check if a substring contains at least one vowel
  const hasVowel = (s: string) => s.split('').some(isVowel);

  // Helper: check if first part is a "complete" syllable/word
  // Complete means either:
  // 1. Ends with consonant(s) after a vowel (like "Ink", "Split")
  // 2. Ends with vowel but has CVC structure before it (like "Fate" = F-a-t-e)
  const isCompleteSyllable = (s: string): boolean => {
    if (s.length < 2) return false;

    const lastChar = s[s.length - 1];
    const lastIsVowel = isVowel(lastChar);

    if (!lastIsVowel) {
      // Ends on consonant - check if there's a vowel before it
      for (let j = s.length - 2; j >= 0; j--) {
        if (isVowel(s[j])) return true;
      }
      return false;
    } else {
      // Ends on vowel - only complete if there's a consonant before this vowel
      // e.g., "Fate" has 't' before 'e', but "Spli" has no consonant before 'i'
      if (s.length >= 2 && !isVowel(s[s.length - 2])) {
        // Has consonant right before final vowel - check if there's a vowel even earlier
        for (let j = s.length - 3; j >= 0; j--) {
          if (isVowel(s[j])) return true; // Has CVC+V pattern like "Fate"
        }
      }
      return false;
    }
  };

  // Look for the best break point - where first part ends and second part begins
  // The most important criterion: first part should be a COMPLETE syllable

  let bestPos = Math.floor(len / 2);
  let bestScore = -Infinity;

  for (let i = 2; i < len - 1; i++) {
    const firstPart = species.slice(0, i);
    const secondPart = species.slice(i);

    // Both parts must contain at least one vowel to be valid word-like segments
    if (!hasVowel(firstPart) || !hasVowel(secondPart)) {
      continue;
    }

    // Check the ending of the first part - this is the key criterion
    const lastChar = species[i - 1];
    const lastIsVowel = isVowel(lastChar);
    const hasCompleteSyllable = isCompleteSyllable(firstPart);

    // Check what the second part starts with
    const nextChar = species[i];
    const nextIsVowel = isVowel(nextChar);

    let score = 0;

    // First part MUST be a complete syllable - this is the key requirement
    // A complete syllable has a vowel followed by consonant(s), or CVC+V pattern
    if (!hasCompleteSyllable) {
      // Incomplete syllables like "Spli" are poor candidates
      score = 2;
    }
    // Complete syllable - now check the boundary pattern
    else if (!lastIsVowel) {
      // Ends with consonant (like "Ink", "Split", "Dream") - excellent
      score = 10;
    } else if (!nextIsVowel) {
      // Ends with vowel, second part starts with consonant (like "Fate|ling") - also excellent
      score = 10;
    }
    // Complete syllable but awkward boundary
    else {
      score = 6;
    }

    // Prefer positions closer to the middle of the word
    // This is the tiebreaker when multiple positions have similar scores
    const distFromMiddle = Math.abs(i - len / 2);
    const positionBonus = (len / 2 - distFromMiddle) * 0.5;
    score += positionBonus;

    if (score > bestScore) {
      bestScore = score;
      bestPos = i;
    }
  }

  return bestPos;
}

/**
 * Split a species name into its two component parts.
 */
export function splitSpeciesName(species: string): [string, string] {
  const breakPoint = findSpeciesBreakPoint(species);
  return [species.slice(0, breakPoint), species.slice(breakPoint)];
}

/**
 * Generate a combined name for a lifeform from two species names.
 * Takes the first part of the primary species and the second part of the secondary species.
 *
 * Examples:
 * - Splitgui + Fateling = Split + ling = Splitling
 * - Inkubi + Splitgui = Ink + gui = Inkgui
 *
 * @param primarySpecies - The primary species name (we take the first part)
 * @param secondarySpecies - The secondary species name (we take the second part)
 * @returns A combined name with proper capitalization
 */
export function generateLifeformName(primarySpecies: string, secondarySpecies: string): string {
  // Handle edge cases
  if (!primarySpecies || !secondarySpecies) {
    return primarySpecies || secondarySpecies || 'Unknown';
  }

  // Split both species into their two parts
  const [primaryFirst] = splitSpeciesName(primarySpecies);
  const [, secondarySecond] = splitSpeciesName(secondarySpecies);

  // Combine: first part of primary + second part of secondary
  const combined = primaryFirst + secondarySecond.toLowerCase();
  return combined.charAt(0).toUpperCase() + combined.slice(1);
}

// ==================== STYLE AND STANCE NAME GENERATION ====================

type WordType = 'verb' | 'noun' | 'adjective';

export interface WordPool {
  verbs: Translatable[];
  nouns: Translatable[];
  adjectives: Translatable[];
}

const simplePatternsA: Translatable[] = [
  tr('{noun} {noun}', undefined, 'name-pattern'),
  tr('{verb} {verb}', undefined, 'name-pattern'),
  tr('{adjective} {noun}', undefined, 'name-pattern'),
  tr('{verb} {noun}', undefined, 'name-pattern'),
  tr('The {adjective} {noun}', undefined, 'name-pattern'),
  tr('{verb} {noun}', undefined, 'name-pattern'),
];

const complexPatternsA: Translatable[] = [
  tr('The {verb} {noun}', undefined, 'name-pattern'),
  tr('The {verb}ing {noun}', undefined, 'name-pattern'),
  tr('{verb} {adjective} {noun}', undefined, 'name-pattern'),
  tr('{verb} {adjective} {noun} of the {noun}', undefined, 'name-pattern'),
  tr('{verb} of the {adjective} {noun}', undefined, 'name-pattern'),
  tr('{adjective} of the {adjective} {noun}', undefined, 'name-pattern'),
  tr('{noun} and {adjective} {noun}', undefined, 'name-pattern'),
  tr('{noun} and {noun}', undefined, 'name-pattern'),
  tr('{verb} and {verb}', undefined, 'name-pattern'),
  tr('{verb} of the {adjective} {noun}', undefined, 'name-pattern'),
];

function getRandomElement<T>(array: T[], rng: Prando): T {
  return array[rng.nextInt(0, array.length - 1)];
}

function capitalizeFirstLetter(string: string): string {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export function generateName(
  names: string[],
  wordPool: WordPool,
  complexity: 'simple' | 'complex' = 'simple',
): string {
  const rng = new Prando(names.join(','));

  const patterns =
    complexity === 'simple' ? simplePatternsA : [...simplePatternsA, ...complexPatternsA];
  let pattern = t(getRandomElement(patterns, rng));

  const pools: Record<WordType, Translatable[]> = {
    verb: [...wordPool.verbs],
    noun: [
      ...wordPool.nouns,
      ...names.flatMap((name) =>
        name.split(' ').filter((word) => !/^\(.+\)$/.test(word)),
      ),
    ],
    adjective: [...wordPool.adjectives],
  };

  let output = pattern;
  while (true) {
    const verbingMatch = output.match(/\{verb\}ing/);
    if (verbingMatch) {
      const verbPool = pools.verb;
      if (verbPool.length === 0) {
        output = output.replace('{verb}ing', '');
        continue;
      }
      const verbIndex = rng.nextInt(0, verbPool.length - 1);
      const verb = t(verbPool.splice(verbIndex, 1)[0]);
      const participle =
        verb.length > 1 && verb.endsWith('e') ? `${verb.slice(0, -1)}ing` : `${verb}ing`;
      output = output.replace('{verb}ing', capitalizeFirstLetter(participle));
      continue;
    }

    const match = output.match(/{(verb|noun|adjective)}/);
    if (!match) break;

    const type = match[1] as WordType;
    const pool = pools[type];

    if (pool.length === 0) {
      output = output.replace(`{${type}}`, '');
      continue;
    }

    const index = rng.nextInt(0, pool.length - 1);
    const replacement = capitalizeFirstLetter(t(pool.splice(index, 1)[0]));
    output = output.replace(`{${type}}`, replacement);
  }

  return output;
}
