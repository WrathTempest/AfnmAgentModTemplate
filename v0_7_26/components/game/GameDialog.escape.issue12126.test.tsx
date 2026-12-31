// @vitest-environment jsdom
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import KeybindingProvider from '../hooks/keybinding/KeybindingProvider';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { ThemeContext, type ThemeContextProps } from '../contexts/theme/ThemeContext';
import { GameDialog } from './GameDialog';
import { SearchableMenu } from '../mui/SearchableMenu';

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('../tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../mui/GameCloseButton', () => ({
  GameCloseButton: () => null,
}));

const theme: ThemeContextProps = {
  fontSize: 16,
  setFontSize: () => {},
  textSpeed: 'normal',
  setTextSpeed: () => {},
  darkMode: false,
  setDarkMode: () => {},
};

const ScreenEscape = ({ onEscape }: { onEscape: () => void }) => {
  useKeybinding(0, { Escape: onEscape });
  return null;
};

const DialogWithMenu = ({ onClose }: { onClose: () => void }) => {
  const [menuOpen, setMenuOpen] = useState(true);
  return (
    <GameDialog id="menu-parent" onClose={onClose}>
      <button>Parent action</button>
      <SearchableMenu
        id="child-menu"
        open={menuOpen}
        anchorPosition={{ top: 20, left: 20 }}
        onClose={() => setMenuOpen(false)}
        items={[{ title: 'Quartz', category: '', onClick: () => {} }]}
        virtualised={false}
      />
    </GameDialog>
  );
};

const renderDialogs = (children: React.ReactNode) =>
  render(
    <ThemeContext.Provider value={theme}>
      <KeybindingProvider>{children}</KeybindingProvider>
    </ThemeContext.Provider>,
  );

const pressEscape = (target: HTMLElement) => {
  fireEvent.keyDown(target, { key: 'Escape', code: 'Escape' });
  fireEvent.keyUp(target, { key: 'Escape', code: 'Escape' });
};

beforeEach(() => {
  Object.defineProperty(navigator, 'getGamepads', {
    configurable: true,
    value: () => [],
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Escape from focused game dialogs (issues #12126, #12124, #12079)', () => {
  it('closes the selected location once without triggering the screen Escape action', () => {
    const closeLocation = vi.fn();
    const openSettings = vi.fn();
    const { getByRole } = renderDialogs(
      <>
        <ScreenEscape onEscape={openSettings} />
        <GameDialog id="selected-location" onClose={closeLocation} showBackdrop>
          <button>Enter</button>
        </GameDialog>
      </>,
    );

    const button = getByRole('button', { name: 'Enter' });
    button.focus();
    pressEscape(button);

    expect(closeLocation).toHaveBeenCalledTimes(1);
    expect(openSettings).not.toHaveBeenCalled();
  });

  it('reaches the Settings shortcut through a map dialog that allows screen keybindings', () => {
    const openSettings = vi.fn();
    const { getByRole } = renderDialogs(
      <>
        <ScreenEscape onEscape={openSettings} />
        <GameDialog id="world-map" allowKeybinding>
          <button>Map location</button>
        </GameDialog>
      </>,
    );

    pressEscape(getByRole('button'));

    expect(openSettings).toHaveBeenCalledTimes(1);
  });

  it('closes only the innermost dialog', () => {
    const closeLocation = vi.fn();
    const closeCharacter = vi.fn();
    const { getByRole } = renderDialogs(
      <GameDialog id="selected-location" onClose={closeLocation}>
        <GameDialog id="selected-character" onClose={closeCharacter}>
          <button>Character action</button>
        </GameDialog>
      </GameDialog>,
    );

    pressEscape(getByRole('button'));

    expect(closeCharacter).toHaveBeenCalledTimes(1);
    expect(closeLocation).not.toHaveBeenCalled();
  });

  it('still suppresses shortcuts while typing in a dialog input', () => {
    const onClose = vi.fn();
    const { getByRole } = renderDialogs(
      <GameDialog id="search-dialog" onClose={onClose}>
        <input aria-label="Search" />
      </GameDialog>,
    );

    pressEscape(getByRole('textbox'));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('lets a dropdown consume Escape without also closing its parent dialog', () => {
    const onClose = vi.fn();
    const { getByRole } = renderDialogs(<DialogWithMenu onClose={onClose} />);

    fireEvent.keyDown(getByRole('menu'), { key: 'Escape', code: 'Escape' });
    // Closing the menu on keydown restores focus to the enclosing dialog.
    fireEvent.keyUp(getByRole('button', { name: 'Parent action' }), {
      key: 'Escape',
      code: 'Escape',
    });

    expect(onClose).not.toHaveBeenCalled();
    pressEscape(getByRole('button', { name: 'Parent action' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
