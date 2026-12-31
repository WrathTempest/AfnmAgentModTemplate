// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { BugReportContext } from '../bugReport/BugReportContext';

const useSaveReducerMock = vi.fn();

vi.mock('../../../store', () => ({
  useSaveReducer: (saveName: string | undefined) => useSaveReducerMock(saveName),
}));

vi.mock('../../../screens/mainMenu/MainMenuScreen', () => ({
  MainMenuScreen: ({ setSave }: { setSave: (name: string) => void }) => (
    <div data-testid="main-menu">
      <button data-testid="continue" onClick={() => setSave('save_abc')}>
        Continue
      </button>
    </div>
  ),
}));

vi.mock('../../../mod/modStoreRegistry', () => ({
  setActiveStore: () => {},
}));

vi.mock('../../hooks/analytics/AnalyticsService', () => ({
  getAnalyticsService: () => null,
}));

vi.mock('../../mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../../../mod/ModLoaderContext', () => ({
  ModLoaderContext: React.createContext({ loadedMods: [] }),
}));

import { SaveRouter } from './SaveRouter';

const idleHookReturn = {
  store: {},
  saveManager: {},
  loadedSave: undefined,
  loadFailed: false,
  loadError: undefined,
};

beforeEach(() => {
  useSaveReducerMock.mockReset();
  useSaveReducerMock.mockReturnValue(idleHookReturn);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('SaveRouter load failure handling', () => {
  it('returns to the main menu when loading a save fails', () => {
    const reportSaveLoadFailure = vi.fn();
    const harness = render(
      <BugReportContext.Provider value={{ reportSaveLoadFailure }}>
        <SaveRouter>game</SaveRouter>
      </BugReportContext.Provider>,
    );

    expect(harness.queryByTestId('main-menu')).not.toBeNull();

    fireEvent.click(harness.getByTestId('continue'));

    expect(harness.queryByTestId('main-menu')).toBeNull();

    useSaveReducerMock.mockReturnValue({
      ...idleHookReturn,
      loadFailed: true,
      loadError: { error: new Error('Failed while parsing the save file'), saveData: '{broken' },
    });
    harness.rerender(
      <BugReportContext.Provider value={{ reportSaveLoadFailure }}>
        <SaveRouter>game</SaveRouter>
      </BugReportContext.Provider>,
    );

    expect(harness.queryByTestId('main-menu')).not.toBeNull();
    expect(reportSaveLoadFailure).toHaveBeenCalledWith({
      saveName: 'save_abc',
      error: expect.any(Error),
      saveData: '{broken',
    });
  });
});
