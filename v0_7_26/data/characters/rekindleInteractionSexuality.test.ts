/**
 * Tests for the "I want to talk about us." rekindle choices that let a player
 * on the sworn sibling path of a character pivot back to the lovers path.
 *
 * Background (issue #6591): if a player chose the sworn path as bisexual and
 * later switched their sexuality to straight or gay, the rekindle choice
 * remained visible even when their new sexuality excluded a romance with the
 * character (e.g. a female player who switched to gay still saw Pi Lip's
 * "Become Lovers" option). Each rekindle choice now carries a `sexuality`
 * condition keyed to the character's gender plus `hideIfDisabled`, so the
 * option disappears whenever the player's current sexuality no longer permits
 * the romance.
 */

import { describe, it, expect } from 'vitest';
import { piLipRekindleChoice } from './piLip/interactions/piLipRekindleInteraction';
import { ziLiangRekindleChoice } from './ziLiang/interactions/ziLiangRekindleInteraction';
import { lingxiGianRekindleChoice } from './lingxiGian/interactions/lingxiGianRekindleInteraction';
import { aeiMaRekindleChoice } from './aeiMa/interactions/aeiMaRekindleInteraction';
import { piLip } from './piLip/piLip';
import { ziLiang } from './ziLiang/ziLiang';
import { lingxiGian } from './lingxiGian/lingxiGian';
import { aeiMa } from './aeiMa/aeiMa';

interface CharacterRekindleCase {
  name: string;
  character: typeof piLip;
  rekindle: typeof piLipRekindleChoice;
}

const cases: CharacterRekindleCase[] = [
  { name: 'Pi Lip', character: piLip, rekindle: piLipRekindleChoice },
  { name: 'Zi Liang', character: ziLiang, rekindle: ziLiangRekindleChoice },
  { name: 'Lingxi Gian', character: lingxiGian, rekindle: lingxiGianRekindleChoice },
  { name: 'Aei Ma', character: aeiMa, rekindle: aeiMaRekindleChoice },
];

describe('rekindle interactions filter by player sexuality', () => {
  for (const { name, character, rekindle } of cases) {
    describe(`${name} rekindle choice`, () => {
      it('targets the character\'s own gender', () => {
        // The sexuality condition must key off the character's gender so the
        // option is hidden only when the player's sexuality conflicts with
        // this specific character. Mismatches here are how issue #6591
        // surfaced: a rekindle choice wired to the wrong gender would hide
        // the option for romance-compatible players or show it for ones who
        // can't romance the character.
        expect(character.gender).toBeTruthy();
        expect(rekindle.condition).toEqual({
          kind: 'sexuality',
          targetSex: character.gender,
        });
      });

      it('hides the choice when the sexuality condition is unsatisfied', () => {
        // hideIfDisabled ensures the choice disappears entirely rather than
        // rendering as a greyed-out button. The bug report shows the player
        // expected the option to simply not be there when the romance was
        // no longer permitted.
        expect(rekindle.hideIfDisabled).toBe(true);
      });

      it('still gates the choice on the sworn relationship path', () => {
        // The sworn-path gate is the original behaviour and must be preserved:
        // the option should never appear for a player who is not on the
        // sworn path, regardless of their sexuality.
        expect(rekindle.showCondition).toMatch(/sworn.*==\s*1/);
      });
    });
  }
});