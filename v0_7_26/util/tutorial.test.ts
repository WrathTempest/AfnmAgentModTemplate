import { expect, it } from 'vitest';
import type { TutorialState } from '../types/reduxState';
import { restoreTutorialProgress } from './tutorial';

it('preserves unfinished explanations when loading a save', () => {
  const state: TutorialState = {
    currentTutorial: { name: 'craftingTutorial', contexts: ['crafting'], steps: [] },
    currentStep: 3,
    progress: { locationTutorial: 1 },
  };
  expect(restoreTutorialProgress(state)).toBe(true);
  expect(state).toEqual({
    currentTutorial: undefined,
    currentStep: 0,
    progress: { craftingTutorial: 3, locationTutorial: 1 },
  });
  expect(restoreTutorialProgress(state)).toBe(false);
});

it('restarts old guided sequences at the beginning of their replacement explanation', () => {
  const state: TutorialState = {
    currentTutorial: { name: 'setStanceTutorial', steps: [] },
    currentStep: 11,
  };
  restoreTutorialProgress(state);
  expect(state.progress?.setStanceTutorial).toBe(0);
});
