import { expect, test, describe } from 'vitest';
import { evalExpNoFloor } from '../../../../util/evalExpNoFloor';
import { yichanCoreDialogues } from './yichanFormationCoreDialogue';

// Regression test for GitHub issue #7288.
//
// Mo's "explain your finding" talk interaction (offered after the player
// decides the fate of the yichan formation core) used to be repeatable
// because the gate condition was malformed: it was missing `&&` operators
// between the `realm > 2` and `yichanSituationExplained == 0` checks, so
// mathjs would parse `realm > 2 yichanSituationExplained == 0` as
// `(realm > 2 * yichanSituationExplained) == 0` (implicit multiplication),
// silently destroying the `yichanSituationExplained == 0` gate.
//
// In the leave-then-take exploit the user described, leaving the orb sets
// `yichanCoreLeftAlone = 1`, then later taking the orb sets
// `yichanCoreTaken = 1`. Either subterm of the OR in the broken condition
// can keep the dialog listed as available, so the player could re-trigger
// the long reward path (tEnhanceExcessMirror + approval) over and over.
//
// This test pulls the live `condition` from `yichanCoreDialogues` so any
// future regression that re-introduces the malformed string is detected
// here.

describe('yichanCoreDialogues condition (issue #7288)', () => {
  const condition = yichanCoreDialogues.condition;

  test('once explained (left-alone then took-core exploit path), interaction must not re-trigger', () => {
    // Leave-then-take path: both flags set, situation already explained.
    const vars = {
      yichanCoreTaken: 1,
      yichanCoreLeftAlone: 1,
      yichanSituationExplained: 1,
      realm: 3,
    };
    expect(evalExpNoFloor(condition, vars)).toBe(0);
  });

  test('once explained via left-alone path at realm 3, interaction must not re-trigger', () => {
    const vars = {
      yichanCoreTaken: 0,
      yichanCoreLeftAlone: 1,
      yichanSituationExplained: 1,
      realm: 3,
    };
    expect(evalExpNoFloor(condition, vars)).toBe(0);
  });

  test('once explained via took-core path at realm 3, interaction must not re-trigger', () => {
    const vars = {
      yichanCoreTaken: 1,
      yichanCoreLeftAlone: 0,
      yichanSituationExplained: 1,
      realm: 3,
    };
    expect(evalExpNoFloor(condition, vars)).toBe(0);
  });

  test('once explained at realm 2 (qiCondensation), interaction must not re-trigger', () => {
    // Boundary case: the original malformed expression `(realm > 2 * explained) == 0`
    // could wrongly evaluate to true at realm=2 even after explanation, so the
    // dialog could keep re-offering itself.
    const vars = {
      yichanCoreTaken: 1,
      yichanCoreLeftAlone: 1,
      yichanSituationExplained: 1,
      realm: 2,
    };
    expect(evalExpNoFloor(condition, vars)).toBe(0);
  });

  test('before explanation at realm 3 with left-alone flag set, interaction IS available', () => {
    // Sanity check: the negative `yichanSituationExplained == 0` gate must
    // still actually let the dialog through the first time.
    const vars = {
      yichanCoreTaken: 0,
      yichanCoreLeftAlone: 1,
      yichanSituationExplained: 0,
      realm: 3,
    };
    expect(evalExpNoFloor(condition, vars)).toBe(1);
  });
});
