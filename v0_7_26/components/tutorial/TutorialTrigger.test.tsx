import { TUTORIAL_OVERLAY_Z_INDEX } from '../../util/topLayerZIndex';
// @vitest-environment jsdom
import React from 'react';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ButtonHTMLAttributes } from 'react';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider, useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store';
import { advanceTutorial, resetTutorial } from '../../store/slices/tutorialSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { afterEach, expect, it, vi } from 'vitest';
import tutorialReducer from '../../store/slices/tutorialSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import { TutorialTrigger } from './TutorialTrigger';
import TutorialWrapper from './TutorialWrapper';
import { useTutorialSurface } from './tutorialContext';
import { equipmentRow } from '../../data/tutorial/tutorialIds';
import { ControllerContext } from '../controller/ControllerContext';
import type {
  ControllerContextValue,
  ControllerElementActions,
} from '../controller/controllerTypes';

vi.mock('../../data/tutorial/tutorials', async () => ({
  tutorials: [
    (await import('../../data/tutorial/inventoryTutorial')).inventoryTutorial,
    {
      name: 'automaticGuide',
      autoStart: true,
      contexts: ['automatic-screen', 'automatic-dialog'],
      skippable: true,
      steps: [
        { kind: 'click', elementId: 'open' },
        { kind: 'wait', elementId: 'close', description: 'Close the dialog.' },
        { kind: 'general', description: 'Automatic explanation.' },
      ],
    },
    {
      name: 'legacyGuide',
      skippable: false,
      steps: [
        { kind: 'click', elementId: 'open' },
        { kind: 'wait', elementId: 'close', description: 'Close the dialog.' },
        { kind: 'general', description: 'Legacy explanation.' },
      ],
    },
    {
      name: 'locationGuide',
      contexts: ['festival-location'],
      autoStart: true,
      skippable: true,
      steps: [
        { kind: 'general', description: 'Explore the village.' },
        { kind: 'describe', elementId: 'journal', description: 'Here is your journal.' },
        { kind: 'describe', elementId: 'inventory', description: 'Here is your inventory.' },
      ],
    },
  ],
}));
vi.mock('../../util/determineCurrentScreen', () => ({
  determineCurrentScreen: (state: { screen: { screen: string } }) => state.screen.screen,
}));
vi.mock('../../util/translation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/translation')>();
  return { ...actual, t: (value: string) => value };
});
vi.mock('../hooks/analytics/AnalyticsContext', () => ({
  useAnalytics: () => ({ addProgressionEvent: vi.fn() }),
}));
vi.mock('../mui/GameButton', () => ({
  GameButton: ({ children, onClick }: ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

const screenSlice = createSlice({
  name: 'screen',
  initialState: { screen: 'location' },
  reducers: {
    visit: (state, action: PayloadAction<string>) => {
      state.screen = action.payload;
    },
  },
});

afterEach(cleanup);

const makeStore = () =>
  configureStore({
    reducer: {
      tutorial: tutorialReducer,
      gameData: gameDataReducer,
      screen: screenSlice.reducer,
      player: () => ({ player: { socialStats: { age: 16 } } }),
      calendar: () => ({ month: 12 }),
      newGame: () => ({ playtime: 0 }),
    },
  });

const FestivalTutorialSurface = ({ active = true }: { active?: boolean }) => {
  useTutorialSurface(active ? 'festival-location' : undefined, 0);
  return null;
};

it('does not start the festival location guide on an ordinary location', () => {
  const store = makeStore();
  const view = render(
    <Provider store={store}>
      <TutorialTrigger />
      <FestivalTutorialSurface active={false} />
    </Provider>,
  );

  expect(store.getState().tutorial.currentTutorial).toBeUndefined();

  view.rerender(
    <Provider store={store}>
      <TutorialTrigger />
      <FestivalTutorialSurface />
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial?.name).toBe('locationGuide');
});

it('uses the original skip control and highlights each described element in turn', () => {
  const store = makeStore();
  render(
    <Provider store={store}>
      <TutorialTrigger>
        <FestivalTutorialSurface />
        <TutorialWrapper elementId="journal">
          <button>Journal</button>
        </TutorialWrapper>
        <TutorialWrapper elementId="inventory">
          <button>Inventory</button>
        </TutorialWrapper>
      </TutorialTrigger>
    </Provider>,
  );

  expect(screen.getByText('Skip Tutorial')).toBeTruthy();
  fireEvent.click(screen.getByText('Click anywhere to continue'));
  expect(screen.getByText('Here is your journal.')).toBeTruthy();
  const popup = screen.getByText('Here is your journal.').closest('.MuiPopper-root');
  if (!popup) throw new Error('Missing tutorial popup');
  expect(Number(getComputedStyle(popup).zIndex)).toBeGreaterThan(TUTORIAL_OVERLAY_Z_INDEX);
  expect(screen.getByText('Journal').getAttribute('aria-describedby')).toBe('tutorialDescription');
  expect(screen.getByText('Inventory').getAttribute('aria-describedby')).toBeNull();

  const journalDescription = screen
    .getByText('Here is your journal.')
    .closest('#tutorialDescription');
  if (!journalDescription) throw new Error('Missing highlighted journal explanation');
  fireEvent.keyDown(journalDescription, { key: 'Enter' });
  expect(screen.getByText('Here is your inventory.')).toBeTruthy();
  expect(screen.getByText('Inventory').getAttribute('aria-describedby')).toBe(
    'tutorialDescription',
  );
  expect(screen.getByText('Journal').getAttribute('aria-describedby')).toBeNull();

  fireEvent.click(screen.getByText('Skip Tutorial'));
  expect(store.getState().gameData.flags.locationGuideCompleted).toBe(1);
});

it('maps controller confirm to Next and back to Skip Tutorial', async () => {
  const store = makeStore();
  const actions = new Map<HTMLElement, () => ControllerElementActions>();
  const controller: ControllerContextValue = {
    active: true,
    inspecting: false,
    family: 'xbox',
    inspections: [],
    setInspectionTarget: () => {},
    registerTooltip: () => () => {},
    focusTooltip: () => {},
    inspectTooltip: () => {},
    registerActions: (element, getActions) => {
      actions.set(element, getActions);
      return () => actions.delete(element);
    },
  };

  render(
    <ControllerContext.Provider value={controller}>
      <Provider store={store}>
        <TutorialTrigger>
          <FestivalTutorialSurface />
          <TutorialWrapper elementId="journal">
            <button>Journal</button>
          </TutorialWrapper>
        </TutorialTrigger>
      </Provider>
    </ControllerContext.Provider>,
  );

  expect(screen.queryByText('Skip Tutorial')).toBeNull();
  const tutorialBox = document.getElementById('tutorialBox');
  if (!tutorialBox) throw new Error('Missing tutorial overlay');
  const tutorialActions = actions.get(tutorialBox)?.();
  expect(tutorialActions?.confirm?.label).toBe('Next');
  expect(tutorialActions?.back?.label).toBe('Skip Tutorial');

  act(() => tutorialActions?.confirm?.run());
  expect(store.getState().tutorial.currentStep).toBe(1);

  let descriptionActions: ControllerElementActions | undefined;
  await waitFor(() => {
    const target = [...actions.keys()].find(
      (element) => element.dataset.controllerModal === 'tutorial-description',
    );
    descriptionActions = target ? actions.get(target)?.() : undefined;
    expect(descriptionActions?.confirm?.label).toBe('Next');
  });
  expect(descriptionActions?.back?.label).toBe('Skip Tutorial');

  act(() => descriptionActions?.confirm?.run());
  expect(store.getState().tutorial.currentStep).toBe(2);
  act(() => descriptionActions?.back?.run());
  expect(store.getState().gameData.flags.locationGuideCompleted).toBe(1);
});

it.each(['player-inventory', 'event-player-inventory'])(
  'explains %s on its first visit without unlock flags and never repeats after completion',
  (context) => {
    const store = makeStore();
    store.dispatch(screenSlice.actions.visit('newgame'));
    render(
      <Provider store={store}>
        <TutorialTrigger>
          <TutorialWrapper elementId={equipmentRow}>
            <div>Equipment</div>
          </TutorialWrapper>
        </TutorialTrigger>
      </Provider>,
    );
    expect(store.getState().tutorial.currentTutorial).toBeUndefined();
    expect(store.getState().gameData.flags?.inventoryTutorialCompleted).toBeUndefined();

    act(() => {
      store.dispatch(screenSlice.actions.visit(context));
    });
    expect(store.getState().tutorial.currentTutorial?.name).toBe('inventoryTutorial');
    expect(store.getState().gameData.flags.inventoryTutorial).toBeUndefined();
    fireEvent.click(screen.getByText('Click anywhere to continue'));
    expect(store.getState().tutorial.currentStep).toBe(1);
    fireEvent.click(screen.getByText('Click anywhere to continue'));
    expect(store.getState().tutorial.currentStep).toBe(2);
    expect(screen.getByText('Equipment').getAttribute('aria-describedby')).toBe(
      'tutorialDescription',
    );
    fireEvent.keyDown(document.getElementById('tutorialDescription')!, { key: 'Enter' });
    expect(store.getState().gameData.flags?.inventoryTutorialCompleted).toBe(1);

    act(() => {
      store.dispatch(screenSlice.actions.visit('map'));
    });
    act(() => {
      store.dispatch(screenSlice.actions.visit(context));
    });
    expect(store.getState().tutorial.currentTutorial).toBeUndefined();
  },
);

it('waits for the matching screen and resumes an unfinished explanation when returning', () => {
  const store = makeStore();
  store.dispatch(screenSlice.actions.visit('map'));
  const view = render(
    <Provider store={store}>
      <TutorialTrigger>
        <FestivalTutorialSurface active={false} />
      </TutorialTrigger>
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial).toBeUndefined();
  act(() => {
    store.dispatch(screenSlice.actions.visit('location'));
  });
  view.rerender(
    <Provider store={store}>
      <TutorialTrigger>
        <FestivalTutorialSurface />
      </TutorialTrigger>
    </Provider>,
  );
  fireEvent.click(screen.getByText('Click anywhere to continue'));
  expect(store.getState().tutorial.currentStep).toBe(1);
  act(() => {
    store.dispatch(screenSlice.actions.visit('map'));
  });
  view.rerender(
    <Provider store={store}>
      <TutorialTrigger>
        <FestivalTutorialSurface active={false} />
      </TutorialTrigger>
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial).toBeUndefined();
  expect(store.getState().gameData.flags.locationGuideCompleted).toBeUndefined();
  act(() => {
    store.dispatch(screenSlice.actions.visit('location'));
  });
  view.rerender(
    <Provider store={store}>
      <TutorialTrigger>
        <FestivalTutorialSurface />
      </TutorialTrigger>
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial?.name).toBe('locationGuide');
  expect(store.getState().tutorial.currentStep).toBe(1);
});

const LegacyControls = () => {
  const dispatch = useDispatch<AppDispatch>();
  return (
    <>
      <button onClick={() => dispatch(advanceTutorial('open'))}>Open legacy dialog</button>
      <button onClick={() => dispatch(advanceTutorial('close'))}>Close legacy dialog</button>
      <button onClick={() => dispatch(advanceTutorial(undefined))}>Read explanation</button>
    </>
  );
};

it('preserves existing tutorial steps, action advancement, and one-time flag triggering', () => {
  const store = makeStore();
  store.dispatch(screenSlice.actions.visit('map'));
  store.dispatch(setFlag({ flag: 'legacyGuide', value: 1 }));
  render(
    <Provider store={store}>
      <TutorialTrigger />
      <LegacyControls />
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial?.steps.map((step) => step.kind)).toEqual([
    'click',
    'wait',
    'general',
  ]);
  expect(store.getState().tutorial.currentTutorial?.skippable).toBe(false);
  fireEvent.click(screen.getByText('Open legacy dialog'));
  expect(store.getState().tutorial.currentStep).toBe(1);
  fireEvent.click(screen.getByText('Read explanation'));
  expect(store.getState().tutorial.currentStep).toBe(1);
  fireEvent.click(screen.getByText('Close legacy dialog'));
  expect(store.getState().tutorial.currentStep).toBe(2);
  fireEvent.click(screen.getByText('Read explanation'));
  expect(store.getState().tutorial.currentTutorial).toBeUndefined();
  expect(store.getState().gameData.flags.legacyGuideCompleted).toBe(1);
});

it('does not restart an existing tutorial whose Started flag is already set', () => {
  const store = makeStore();
  store.dispatch(screenSlice.actions.visit('map'));
  store.dispatch(setFlag({ flag: 'legacyGuide', value: 1 }));
  store.dispatch(setFlag({ flag: 'legacyGuideStarted', value: 1 }));
  render(
    <Provider store={store}>
      <TutorialTrigger />
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial).toBeUndefined();
});

const ConditionalSurface = ({ ready }: { ready: boolean }) => {
  useTutorialSurface(ready ? 'automatic-screen' : undefined, 0);
  return null;
};

it('automatically starts guided tutorials on their surface and preserves click and wait steps', () => {
  const store = makeStore();
  store.dispatch(screenSlice.actions.visit('map'));
  const view = render(
    <Provider store={store}>
      <TutorialTrigger />
      <ConditionalSurface ready={false} />
      <LegacyControls />
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial).toBeUndefined();
  view.rerender(
    <Provider store={store}>
      <TutorialTrigger />
      <ConditionalSurface ready={true} />
      <LegacyControls />
    </Provider>,
  );
  expect(store.getState().tutorial.currentTutorial?.name).toBe('automaticGuide');
  expect(store.getState().tutorial.currentTutorial?.steps.map((step) => step.kind)).toEqual([
    'click',
    'wait',
    'general',
  ]);
  fireEvent.click(screen.getByText('Open legacy dialog'));
  expect(store.getState().tutorial.currentStep).toBe(1);
  fireEvent.click(screen.getByText('Read explanation'));
  expect(store.getState().tutorial.currentStep).toBe(1);
  fireEvent.click(screen.getByText('Close legacy dialog'));
  expect(store.getState().tutorial.currentStep).toBe(2);
  fireEvent.click(screen.getByText('Read explanation'));
  expect(store.getState().tutorial.currentTutorial).toBeUndefined();
  expect(store.getState().gameData.flags.automaticGuideCompleted).toBe(1);
});

const ResetLocationControls = () => {
  const dispatch = useDispatch<AppDispatch>();
  return (
    <button onClick={() => dispatch(resetTutorial('locationGuide'))}>Reset location guide</button>
  );
};

it('restarts a reset location tutorial from its first step', () => {
  const store = makeStore();
  render(
    <Provider store={store}>
      <TutorialTrigger>
        <FestivalTutorialSurface />
      </TutorialTrigger>
      <LegacyControls />
      <ResetLocationControls />
    </Provider>,
  );
  fireEvent.click(screen.getByText('Read explanation'));
  fireEvent.click(screen.getByText('Read explanation'));
  fireEvent.click(screen.getByText('Read explanation'));
  expect(store.getState().gameData.flags.locationGuideCompleted).toBe(1);
  fireEvent.click(screen.getByText('Reset location guide'));
  expect(store.getState().tutorial.currentTutorial?.name).toBe('locationGuide');
  expect(store.getState().tutorial.currentStep).toBe(0);
  expect(screen.getByText('Explore the village.')).toBeTruthy();
});
