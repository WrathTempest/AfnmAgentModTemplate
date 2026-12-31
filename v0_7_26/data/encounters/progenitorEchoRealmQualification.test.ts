/**
 * Tests for progenitorEchoRealmQualificationSteps.
 *
 * The realmbreak to Pillar Creation is granted after enough progenitor echo
 * victories are tallied. Lyeeedar clarified in issue #7278 that the 3 victories
 * must occur in 3 DIFFERENT years. Defeating the same progenitor's echo at
 * both PC and LF tiers in a single year (the LF cascade counts toward the PC
 * counter too) used to allow realmbreak in only 2 years. These tests pin the
 * year-uniqueness requirement so the bug cannot regress.
 */
import { describe, it, expect } from 'vitest';
import { EventStep } from '../../types/event';
import { progenitorEchoRealmQualificationSteps } from './progenitorEchoRealmQualification';
import { tournamentWinsAtRealmFlag } from '../quests/questFlags';

const PC_FLAG = tournamentWinsAtRealmFlag(5);
const LF_FLAG = tournamentWinsAtRealmFlag(6);

const flattenSteps = (steps: EventStep[]): EventStep[] => {
  const out: EventStep[] = [];
  for (const step of steps) {
    out.push(step);
    if (step.kind === 'conditional') {
      for (const branch of step.branches) {
        out.push(...flattenSteps(branch.children));
      }
    }
  }
  return out;
};

const findConditional = (steps: EventStep[]): { condition: string; children: EventStep[] }[] => {
  const conditionals: { condition: string; children: EventStep[] }[] = [];
  for (const step of steps) {
    if (step.kind === 'conditional') {
      conditionals.push(...step.branches);
      conditionals.push(...findConditional(step.branches.flatMap((b) => b.children)));
    }
  }
  return conditionals;
};

describe('progenitorEchoRealmQualificationSteps', () => {
  describe('Pillar Creation target', () => {
    const steps = progenitorEchoRealmQualificationSteps('pillarCreation');

    it('returns a non-empty event step array', () => {
      expect(steps.length).toBeGreaterThan(0);
    });

    it('contains a grant condition of >= 3 wins at the PC realm', () => {
      const branches = findConditional(steps);
      const hasGrant = branches.some(
        (b) =>
          b.condition.includes(PC_FLAG) && b.condition.includes('>= 3'),
      );
      expect(hasGrant).toBe(true);
    });

    it('increments tournamentWinsAtRealm_5 on echo victories', () => {
      const all = flattenSteps(steps);
      const increments = all.filter(
        (s) => s.kind === 'flag' && s.flag === PC_FLAG && s.value.includes('+ 1'),
      );
      expect(increments.length).toBeGreaterThan(0);
    });

    it('records the current year into a dedicated win-year flag (issue #7278)', () => {
      // After a successful win, the year of that victory must be persisted
      // into a dedicated flag (something containing "WinYear" or similar),
      // so subsequent same-year wins can be skipped.
      const all = flattenSteps(steps);
      const recordsYear = all.some(
        (s) =>
          s.kind === 'flag' &&
          s.flag !== 'progenitorShrineAccessYear' &&
          /winyear/i.test(s.flag) &&
          s.value === 'year',
      );
      expect(recordsYear).toBe(true);
    });

    it('gates the PC win increment on the new win-year flag (issue #7278)', () => {
      // The PC increment must be wrapped in a conditional that checks the
      // current year against the dedicated win-year flag, so two victories
      // in the same calendar year do not both count toward the >= 3
      // realmbreak threshold. The condition must reference the same flag
      // we use to record the year above.
      const all = flattenSteps(steps);
      const winYearFlag = all.find(
        (s) =>
          s.kind === 'flag' &&
          s.flag !== 'progenitorShrineAccessYear' &&
          /winyear/i.test(s.flag) &&
          s.value === 'year',
      );
      expect(winYearFlag).toBeDefined();
      if (!winYearFlag || winYearFlag.kind !== 'flag') return;

      const branches = findConditional(steps);
      const hasGuard = branches.some((b) => {
        if (!b.condition.includes(winYearFlag.flag)) return false;
        if (!b.condition.includes('year')) return false;
        const inner = flattenSteps(b.children);
        return inner.some(
          (s) => s.kind === 'flag' && s.flag === PC_FLAG && s.value.includes('+ 1'),
        );
      });
      expect(hasGuard).toBe(true);
    });
  });

  describe('Life Flourishing target', () => {
    const steps = progenitorEchoRealmQualificationSteps('lifeFlourishing');

    it('returns a non-empty event step array', () => {
      expect(steps.length).toBeGreaterThan(0);
    });

    it('also gates the LF win increment on a per-year uniqueness flag (issue #7278)', () => {
      // Same regression guard must apply to LF-tier victories.
      const all = flattenSteps(steps);
      const winYearFlag = all.find(
        (s) =>
          s.kind === 'flag' &&
          s.flag !== 'progenitorShrineAccessYear' &&
          /winyear/i.test(s.flag) &&
          s.value === 'year',
      );
      expect(winYearFlag).toBeDefined();
      if (!winYearFlag || winYearFlag.kind !== 'flag') return;

      const branches = findConditional(steps);
      const hasGuard = branches.some((b) => {
        if (!b.condition.includes(winYearFlag.flag)) return false;
        if (!b.condition.includes('year')) return false;
        const inner = flattenSteps(b.children);
        return inner.some(
          (s) => s.kind === 'flag' && s.flag === LF_FLAG && s.value.includes('+ 1'),
        );
      });
      expect(hasGuard).toBe(true);
    });
  });
});
