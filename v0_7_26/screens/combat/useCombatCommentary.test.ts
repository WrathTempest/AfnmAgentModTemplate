import { describe, expect, it } from 'vitest';

import { dominantSchool, dominantSchoolFromStances } from './useCombatCommentary';
import type { Stance } from '../../types/entity';
import type { Technique } from '../../types/technique';
import type { TechniqueElement } from '../../types/element';
import type { RealTechniqueElement } from '../../types/element';

/** A minimal technique carrying only the fields the school reader looks at. */
const tech = (name: string, type: Technique['type']): Technique =>
  ({ name, type, icon: '', effects: [] }) as unknown as Technique;

/** A stance with `count` techniques of the given type. */
const stance = (
  name: string,
  type: 'origin' | TechniqueElement | RealTechniqueElement[],
  count: number,
): Stance => ({
  name,
  techniques: Array.from({ length: count }, (_, i) => tech(`${name}-${i}`, type)),
});

describe('dominantSchool', () => {
  it('picks the most common type across the pool', () => {
    const pool = [
      tech('w1', 'weapon'),
      tech('w2', 'weapon'),
      tech('w3', 'weapon'),
      tech('b1', 'blossom'),
    ];
    expect(dominantSchool(pool)).toBe('weapon');
  });

  it('returns none for an empty pool', () => {
    expect(dominantSchool([])).toBe('none');
  });

  it('skips techniques whose type array is empty', () => {
    const pool = [tech('a', 'weapon'), tech('b', []), tech('c', 'weapon')];
    expect(dominantSchool(pool)).toBe('weapon');
  });
});

/**
 * Regression test for issue #8563:
 *   "Hey, sorry, I couldn't hit the screenshot button quickly…"
 *
 * During a WEAPON tournament the player heard blossom-specific lines
 * ("the bloom just keeps growing" etc.) from the announcer / crowd. The
 * school reader was counting techniques across EVERY stance the player
 * owns, including the inactive ones, so a player with more blossom
 * techniques parked in their other stances than weapon in their active
 * stance got blossom commentary while fighting with weapon.
 *
 * The school the player is CURRENTLY fighting with is determined by the
 * active stance (and the round queue, which mirrors it). Other stances
 * the player owns but is not using must not influence it.
 */
describe('dominantSchoolFromStances: issue #8563', () => {
  it('reports the active stance school even when an inactive stance has more techniques', () => {
    const weapon = stance('Weapon', 'weapon', 5);
    // Many more blossom techniques sit in an inactive stance. Before the
    // fix the reader counted them and returned 'blossom'.
    const blossom = stance('Blossom', 'blossom', 20);

    // Sanity check: pooling everything DOES pick blossom. This is the bug surface.
    const allPool = [...weapon.techniques, ...blossom.techniques];
    expect(dominantSchool(allPool)).toBe('blossom');

    // The reader must ignore the inactive stances the player owns and report weapon,
    // because the active stance (and the round queue, which mirrors it) is the source
    // of truth for "what school is the player currently fighting with".
    expect(
      dominantSchoolFromStances(undefined, weapon, [weapon, blossom]),
    ).toBe('weapon');
    expect(
      dominantSchoolFromStances(undefined, weapon, [weapon, blossom]),
    ).not.toBe('blossom');
  });

  it('still picks the active stance school when the active stance has many techniques', () => {
    const weapon = stance('Weapon', 'weapon', 20);
    const blossom = stance('Blossom', 'blossom', 5);

    expect(
      dominantSchoolFromStances(undefined, weapon, [weapon, blossom]),
    ).toBe('weapon');
    expect(
      dominantSchoolFromStances(undefined, blossom, [weapon, blossom]),
    ).toBe('blossom');
  });

  it('returns none when the player has no active stance and no round queue', () => {
    expect(dominantSchoolFromStances(undefined, undefined, undefined)).toBe('none');
  });

  it('uses the round queue techniques when they outnumber the active stance', () => {
    // In normal combat the round queue mirrors the active stance, but if the round's
    // techniques are biased another way (e.g. a stance mid-switch) the queue is allowed
    // to win. This guards against accidentally dropping roundTechniques from the pool.
    const weapon = stance('Weapon', 'weapon', 2);
    const blossomRound = Array.from({ length: 5 }, (_, i) => tech(`b${i}`, 'blossom'));

    expect(dominantSchoolFromStances(blossomRound, weapon, [weapon])).toBe('blossom');
    expect(dominantSchoolFromStances(weapon.techniques, weapon, [weapon])).toBe('weapon');
  });
});