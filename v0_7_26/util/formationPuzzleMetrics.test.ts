import { afterEach, expect, it, vi } from 'vitest';
import { initFormationPuzzle } from '../store/slices/formationPuzzleSlice';
import type { FormationPuzzleState } from '../types/reduxState';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('resumes the saved attempt, isolates characters, and drops completed attempts', async () => {
  let raw = JSON.stringify({
    version: 1,
    years: { 2025: { totals: {}, records: { longestFormationPuzzleMs: 120 } } },
  });
  vi.stubGlobal('window', {
    myFS: {
      readPlayerMetrics: async () => raw,
      writePlayerMetrics: async (value: string) => {
        raw = value;
      },
    },
  });
  const state: FormationPuzzleState = { placements: [] };
  const puzzle = {
    active: {
      flagPrefix: 'ward',
      displayName: 'Ward',
      cells: [],
      pool: { nodes: [], glyphs: [] },
      winCondition: [],
    },
    prePlaced: [],
  };
  initFormationPuzzle(state, puzzle);
  const saved = structuredClone(state);
  const id = saved.active?.attemptId;
  if (!id) throw Error('Missing attempt ID');
  const beforeMidnight = new Date(2025, 11, 31, 23).getTime();
  const afterMidnight = new Date(2026, 0, 1, 1).getTime();
  let metrics = await import('./playerMetrics');
  metrics.recordPuzzleTime({ character: 'A', id, ms: 400, at: beforeMidnight });
  metrics.recordPuzzleTime({ character: 'B', id: 'different', ms: 130, at: beforeMidnight });
  await metrics.flushPlayerMetrics();
  vi.resetModules();
  metrics = await import('./playerMetrics');
  metrics.recordPuzzleTime({ character: 'A', id, ms: 75, at: afterMidnight });
  metrics.recordPuzzleTime({ character: 'A', id, ms: 25, at: afterMidnight });
  expect((await metrics.readMetricYears())['2026'].records.longestFormationPuzzleMs).toBe(500);
  expect((await metrics.readMetricYears())['2025'].records.longestFormationPuzzleMs).toBe(400);
  metrics.recordPuzzleTime({ character: 'A', id, finished: true });
  initFormationPuzzle(state, puzzle);
  const retry = state.active?.attemptId;
  if (!retry) throw Error('Missing new attempt ID');
  expect(retry).not.toBe(id);
  metrics.recordPuzzleTime({ character: 'A', id: retry, ms: 100, at: afterMidnight });
  await metrics.flushPlayerMetrics();
  expect(JSON.parse(raw).puzzleAttempts).toEqual({
    A: { id: retry, elapsed: 100 },
    B: { id: 'different', elapsed: 130 },
  });
  metrics.recordPuzzleTime({ character: 'A', id: retry, finished: true });
  await metrics.flushPlayerMetrics();
  expect(JSON.parse(raw).puzzleAttempts).toEqual({ B: { id: 'different', elapsed: 130 } });
  expect((await metrics.readMetricYears())['2026'].records.longestFormationPuzzleMs).toBe(500);
});
