import { describe, expect, it } from 'vitest';
import { statBirthBackgrounds } from '../data/statBirthBackgrounds';
import { physicalStatistics } from '../types/stat';
import { birthStatBand, getStatBirthBackground } from './getStatBirthBackground';
import { initialStartingStats, remainingStatPoints } from './newGamePointBuy';

describe('stat-derived birth backgrounds', () => {
  it('recognises wide investment before selecting a single-stat story', () => {
    const wide = { eyes: 12, meridians: 11, dantian: 11, muscles: 10, digestion: 10, flesh: 8 };
    expect(getStatBirthBackground(wide).name).toBe('Open-Eyed Birth');
    expect(getStatBirthBackground({ ...wide, digestion: 9 }).name).toBe('Clear Pupils');
    expect(
      getStatBirthBackground({
        eyes: 13,
        meridians: 10,
        dantian: 10,
        muscles: 10,
        digestion: 10,
        flesh: 10,
      }).name,
    ).toBe('Open-Eyed Birth');
    expect(
      getStatBirthBackground({
        eyes: 11,
        meridians: 11,
        dantian: 10,
        muscles: 10,
        digestion: 10,
        flesh: 10,
      }).name,
    ).toBe('Untroubled Growth');
    expect(
      getStatBirthBackground({
        eyes: 11,
        meridians: 11,
        dantian: 11,
        muscles: 11,
        digestion: 10,
        flesh: 10,
      }).name,
    ).toBe('Sixfold Constitution');
  });

  it('uses two-point bands and retains all tied strengths', () => {
    expect([8, 9, 10, 11, 12, 13, 14, 15].map(birthStatBand)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    expect(getStatBirthBackground(initialStartingStats).name).toBe('Quiet Birth');
    expect(getStatBirthBackground({ ...initialStartingStats, eyes: 9 }).name).toBe('Quiet Birth');
    expect(getStatBirthBackground({ ...initialStartingStats, eyes: 10 }).name).toBe('Clear Pupils');
    expect(getStatBirthBackground({ ...initialStartingStats, eyes: 11, meridians: 10 }).name).toBe(
      'Threaded Sight',
    );
    expect(getStatBirthBackground({ ...initialStartingStats, eyes: 12, meridians: 11 }).name).toBe(
      'Clear Pupils',
    );
    expect(
      getStatBirthBackground({
        eyes: 10,
        meridians: 10,
        dantian: 10,
        muscles: 10,
        digestion: 10,
        flesh: 10,
      }).name,
    ).toBe('Even Birth');
  });

  it('covers every legal distribution exactly once with 72 reachable, unique stories', () => {
    const reached = new Set<string>();
    const fullBudgetStories = new Set<string>();
    let legal = 0;
    let fullBudget = 0;
    for (let encoded = 0; encoded < 8 ** 6; encoded++) {
      let remaining = encoded;
      const stats = { ...initialStartingStats };
      for (const stat of physicalStatistics) {
        stats[stat] = 8 + (remaining % 8);
        remaining = Math.floor(remaining / 8);
      }
      const points = remainingStatPoints(stats);
      if (points < 0) continue;
      legal++;
      const background = getStatBirthBackground(stats);
      reached.add(background.name);
      const bands = physicalStatistics.map((stat) => Math.floor((stats[stat] - 8) / 2));
      const highest = Math.max(...bands);
      const leaders = physicalStatistics.filter(
        (_, index) => highest > 0 && bands[index] === highest,
      );
      const matches = statBirthBackgrounds.filter(
        (entry) =>
          !entry.wide &&
          entry.strengths.length === leaders.length &&
          entry.strengths.every((stat) => leaders.includes(stat)),
      );
      if (matches.length !== 1)
        throw new Error(`Ambiguous birth background: ${JSON.stringify(stats)}`);
      if (points === 0) {
        fullBudget++;
        fullBudgetStories.add(background.name);
      }
    }
    expect(legal).toBe(19622);
    expect(fullBudget).toBe(1682);
    expect(fullBudgetStories.size).toBe(54);
    expect(reached.size).toBe(72);
    expect(reached.size).toBe(statBirthBackgrounds.length);
    expect(new Set(statBirthBackgrounds.map((entry) => entry.description)).size).toBe(72);
    for (const background of statBirthBackgrounds) {
      expect(Object.keys(background).sort()).toEqual(
        background.wide
          ? ['description', 'name', 'strengths', 'wide']
          : ['description', 'name', 'strengths'],
      );
    }
  });
});
