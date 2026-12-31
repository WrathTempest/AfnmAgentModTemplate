import type { Tutorial } from '../types/tutorial';
import type { TutorialState } from '../types/reduxState';

export const canShowTutorial = (tutorial: Tutorial, context: string) =>
  tutorial.contexts?.includes(context) ?? true;

/** Reload the current definition when its screen is visited after loading a save. */
export const restoreTutorialProgress = (state: TutorialState): boolean => {
  if (!state.currentTutorial) return false;
  const { name, contexts } = state.currentTutorial;
  state.progress = { ...state.progress, [name]: contexts ? state.currentStep : 0 };
  state.currentTutorial = undefined;
  state.currentStep = 0;
  return true;
};
