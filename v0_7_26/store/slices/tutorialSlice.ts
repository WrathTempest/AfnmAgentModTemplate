import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '..';
import { Tutorial } from '../../types/tutorial';
import { setFlag } from './gameDataSlice';
import { TutorialState } from '../../types/reduxState';

const initialState: TutorialState = { currentStep: 0 };

const tutorialSlice = createSlice({
  name: 'tutorial',
  initialState,
  reducers: {
    updateTutorial: (state, payload: PayloadAction<TutorialState>) => {
      state.currentTutorial = payload.payload.currentTutorial;
      state.currentStep = payload.payload.currentStep;
      state.progress = payload.payload.progress;
    },
    clearTutorial: (state) => {
      if (state.currentTutorial) {
        state.progress ??= {};
        state.progress[state.currentTutorial.name] = state.currentStep;
      }
      state.currentTutorial = undefined;
      state.currentStep = 0;
    },
  },
});

export const { updateTutorial, clearTutorial } = tutorialSlice.actions;

export const resetTutorial = (
  name: string,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState().tutorial;
    const progress = { ...state.progress };
    delete progress[name];
    dispatch(
      updateTutorial({
        ...state,
        progress,
        ...(state.currentTutorial?.name === name
          ? { currentTutorial: undefined, currentStep: 0 }
          : {}),
      }),
    );
    dispatch(setFlag({ flag: name, value: 0 }));
    dispatch(setFlag({ flag: name + 'Started', value: 0 }));
    dispatch(setFlag({ flag: name + 'Completed', value: 0 }));
  };
};

export const startTutorial = (
  tutorial: Tutorial,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();

    const state = { ...fullState.tutorial };

    if (!tutorial.contexts) {
      if (state.currentTutorial) {
        dispatch(setFlag({ flag: state.currentTutorial.name + 'Completed', value: 1 }));
      }
      state.currentTutorial = tutorial;
      state.currentStep = 0;
      dispatch(setFlag({ flag: tutorial.name + 'Started', value: 1 }));
      dispatch(updateTutorial(state));
      return;
    }

    state.progress = { ...state.progress };
    if (state.currentTutorial) {
      state.progress[state.currentTutorial.name] = state.currentStep;
    }
    const steps = tutorial.steps;
    if (!steps.length) {
      dispatch(setFlag({ flag: tutorial.name + 'Completed', value: 1 }));
      if (state.currentTutorial?.name === tutorial.name) dispatch(clearTutorial());
      return;
    }
    state.currentTutorial = { ...tutorial, steps, skippable: tutorial.skippable ?? true };
    state.currentStep = Math.min(state.progress[tutorial.name] ?? 0, steps.length - 1);

    dispatch(setFlag({ flag: state.currentTutorial.name + 'Started', value: 1 }));
    dispatch(updateTutorial(state));
  };
};

export const advanceTutorial = (
  event: string | undefined,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();

    const state = { ...fullState.tutorial };

    if (state.currentTutorial) {
      if (
        state.currentTutorial.contexts &&
        !state.currentTutorial.steps.some((step) => step.kind === 'click' || step.kind === 'wait')
      ) {
        if (event !== undefined) return;
        state.currentStep++;
        state.progress = { ...state.progress, [state.currentTutorial.name]: state.currentStep };
      } else {
        const currentStep = state.currentTutorial.steps[state.currentStep];

        if (
          (currentStep.kind === 'click' || currentStep.kind === 'wait') &&
          event === currentStep.elementId
        ) {
          state.currentStep++;
        } else if (event) {
          if (currentStep.kind === 'wait') {
            return;
          }
          const futureInteractiveStepIndex = state.currentTutorial.steps.findIndex(
            (step, index) =>
              index > state.currentStep &&
              (step.kind === 'click' || step.kind === 'wait') &&
              step.elementId === event,
          );

          if (futureInteractiveStepIndex !== -1) {
            state.currentStep = futureInteractiveStepIndex + 1;
          } else {
            return;
          }
        } else {
          if (currentStep.kind === 'wait') {
            return;
          }

          state.currentStep++;
        }
      }

      if (state.currentStep >= state.currentTutorial.steps.length) {
        dispatch(setFlag({ flag: state.currentTutorial.name + 'Completed', value: 1 }));

        state.currentStep = 0;
        state.currentTutorial = undefined;
      }
    }

    dispatch(updateTutorial(state));
  };
};

export const skipTutorial = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();

    const state = { ...fullState.tutorial };

    if (state.currentTutorial) {
      dispatch(setFlag({ flag: state.currentTutorial.name + 'Completed', value: 1 }));

      state.currentStep = 0;
      state.currentTutorial = undefined;
    }

    dispatch(updateTutorial(state));
  };
};

export default tutorialSlice.reducer;
