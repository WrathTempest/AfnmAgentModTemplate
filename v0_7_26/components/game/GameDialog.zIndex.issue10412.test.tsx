// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { ThemeContext, type ThemeContextProps } from '../contexts/theme/ThemeContext';
import { BUG_REPORT_DIALOG_Z_INDEX, TUTORIAL_OVERLAY_Z_INDEX } from '../../util/topLayerZIndex';
import { GameDialog } from './GameDialog';

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('../hooks/keybinding/useKeybinding', () => ({
  useKeybinding: () => {},
}));

vi.mock('../tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../mui/GameCloseButton', () => ({
  GameCloseButton: () => null,
}));

const themeContextValue = {
  fontSize: 16,
  setFontSize: () => {},
  textSpeed: 'normal',
  setTextSpeed: () => {},
  darkMode: false,
  setDarkMode: () => {},
} as unknown as ThemeContextProps;

describe('GameDialog z-index forwarding (issue #10412)', () => {
  afterEach(() => {
    cleanup();
  });

  it('labels a titled dialog with its visible heading', () => {
    const { container } = render(
      <ThemeContext.Provider value={themeContextValue}>
        <div>content behind the dialog</div>
        <GameDialog id="tournament-between-rounds" title="Between Rounds">
          <div>dialog content</div>
        </GameDialog>
      </ThemeContext.Provider>,
    );

    const dialog = document.querySelector('[role="dialog"]');
    const title = document.getElementById('tournament-between-rounds-title');
    expect(dialog?.getAttribute('aria-labelledby')).toBe('tournament-between-rounds-title');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(title?.textContent).toBe('Between Rounds');
    expect(container.getAttribute('aria-hidden')).toBe('true');
  });

  it('leaves Escape closing to the game keybinding handler', () => {
    const onClose = vi.fn();
    const { getByRole } = render(
      <ThemeContext.Provider value={themeContextValue}>
        <GameDialog id="escape-test" onClose={onClose}>
          <div>dialog content</div>
        </GameDialog>
      </ThemeContext.Provider>,
    );
    fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('applies the supplied dialogZIndex as inline z-index on the MUI Dialog root', () => {
    render(
      <ThemeContext.Provider value={themeContextValue}>
        <GameDialog id="bug-report-dialog" dialogZIndex={BUG_REPORT_DIALOG_Z_INDEX}>
          <div>content</div>
        </GameDialog>
      </ThemeContext.Provider>,
    );

    const root = document.querySelector('.MuiDialog-root') as HTMLElement | null;
    expect(root).not.toBeNull();
    expect(root!.style.zIndex).toBe(String(BUG_REPORT_DIALOG_Z_INDEX));
  });

  it('renders the bug-report dialog z-index above the tutorial overlay', () => {
    render(
      <ThemeContext.Provider value={themeContextValue}>
        <GameDialog id="bug-report-dialog" dialogZIndex={BUG_REPORT_DIALOG_Z_INDEX}>
          <div>content</div>
        </GameDialog>
      </ThemeContext.Provider>,
    );

    const root = document.querySelector('.MuiDialog-root') as HTMLElement | null;
    expect(root).not.toBeNull();
    const rendered = Number(root!.style.zIndex);
    expect(Number.isFinite(rendered)).toBe(true);
    expect(rendered).toBeGreaterThan(TUTORIAL_OVERLAY_Z_INDEX);
  });

  it('does not set an inline z-index when dialogZIndex is omitted', () => {
    render(
      <ThemeContext.Provider value={themeContextValue}>
        <GameDialog id="plain-dialog">
          <div>content</div>
        </GameDialog>
      </ThemeContext.Provider>,
    );

    const root = document.querySelector('.MuiDialog-root') as HTMLElement | null;
    expect(root).not.toBeNull();
    expect(root!.style.zIndex).toBe('');
  });
});
