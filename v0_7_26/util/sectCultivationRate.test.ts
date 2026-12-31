import { expect, it } from 'vitest';
import {
  createInitialSectPopulation,
  initialGeneratedSectPopulationTarget,
} from '../data/sect/sectPopulation';
import type { SectDiscipleRank, SectState } from '../types/sect';
import { simulateSectPopulationToMonth } from './sectSimulation';

const initialState = (): SectState => ({
  rank: 'outerDisciple',
  disciples: createInitialSectPopulation(),
  authoredMembers: [],
  nextDiscipleSequence: initialGeneratedSectPopulationTarget,
  populationEvents: [],
});

it.each<{ rank: SectDiscipleRank; progress: number }>([
  { rank: 'outerDisciple', progress: 1 },
  { rank: 'innerDisciple', progress: 1.5 },
  { rank: 'coreDisciple', progress: 3 },
])('applies $rank cultivation resources during monthly advancement', ({ rank, progress }) => {
  const state = initialState();
  for (const disciple of state.disciples) {
    disciple.rank = rank;
    disciple.monthsAtProgress = 0;
    disciple.monthsRequiredForProgress = 1_000;
  }
  simulateSectPopulationToMonth(state, { year: 1066, month: 2 });
  expect(state.disciples.length).toBeGreaterThan(0);
  expect(state.disciples.every((disciple) => disciple.monthsAtProgress === progress)).toBe(true);
});

it('applies a promotion immediately without resetting accrued cultivation', () => {
  const state = initialState();
  for (const disciple of state.disciples) {
    disciple.rank = 'innerDisciple';
    disciple.monthsAtProgress = 0;
    disciple.monthsRequiredForProgress = 1_000;
  }
  simulateSectPopulationToMonth(state, { year: 1066, month: 2 });
  for (const disciple of state.disciples) disciple.rank = 'coreDisciple';
  simulateSectPopulationToMonth(state, { year: 1066, month: 3 });
  expect(state.disciples.length).toBeGreaterThan(0);
  expect(state.disciples.every((disciple) => disciple.monthsAtProgress === 4.5)).toBe(true);
  expect(state.disciples.every((disciple) => disciple.monthsRequiredForProgress === 1_000)).toBe(
    true,
  );
});

it('requires completed compressions for Pillar Creation and qither for Life Flourishing', () => {
  const state = initialState();
  for (const year of [1080, 1100, 1120, 1160]) {
    simulateSectPopulationToMonth(state, { year, month: 1 });
    const pillars = state.disciples.filter((disciple) => disciple.realm === 'pillarCreation');
    expect(pillars.length).toBeGreaterThan(0);
    expect(pillars.every((disciple) => disciple.coreCompressions === 9)).toBe(true);
    expect(state.disciples.some((disciple) => disciple.realm === 'lifeFlourishing')).toBe(false);
  }
});
