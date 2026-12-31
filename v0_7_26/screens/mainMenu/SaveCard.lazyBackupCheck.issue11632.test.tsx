// @vitest-environment jsdom
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SaveCard } from './SaveCard';
import type { Save } from '../../types/mod';
import { AppVersionContext } from '../../components/contexts/appVersion/AppVersionContext';
import { ModLoaderContext } from '../../mod/ModLoaderContext';
import { ThemeContext } from '../../components/contexts/theme/ThemeContext';
import { SfxManagerContext } from '../../components/audio/AudioManagerContext';
import { MusicManagerContext } from '../../components/audio/AudioManagerContext';
import {
  TranslationContext,
  type TranslationContextProps,
} from '../../components/contexts/translation/translationContext';
import { VfxContext, type VfxContextProps } from '../../components/contexts/vfx/vfxContext';
import { KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import { TooltipSystemContext } from '../../components/tooltip/TooltipSystemContext';
import { TooltipDepthContext } from '../../components/tooltip/TooltipDepthContext';

const makeSave = (overrides: Partial<Save> = {}): Save => ({
  dbName: 'save-1',
  playerName: 'Kai Yu',
  forename: 'Kai',
  surname: 'Yu',
  icon: '',
  realm: 'bodyForging',
  realmProgress: 'Late',
  age: 21,
  createdAt: 1700000000000,
  lastPlayed: 1700000000000,
  playtime: 0,
  version: '0.7.15',
  mods: [],
  ...overrides,
});

interface MyFsMock {
  backupFolderExists: ReturnType<typeof vi.fn>;
  discoverSaveBackups: ReturnType<typeof vi.fn>;
  readSaveBackup: ReturnType<typeof vi.fn>;
}

const buildMyFs = (): MyFsMock => ({
  backupFolderExists: vi.fn(async () => false),
  discoverSaveBackups: vi.fn(async () => []),
  readSaveBackup: vi.fn(async () => null),
});

const buildWrappers = (myFs: MyFsMock) => {
  const sfxManager = {
    playSfx: vi.fn(),
  };
  const musicManager = {
    setBgm: vi.fn(),
    setBgmOverride: vi.fn(),
    setAmbience: vi.fn(),
    setAmbienceOverlay: vi.fn(),
  };
  const theme = {
    fontSize: 15,
    setFontSize: () => undefined,
    textSpeed: 'normal' as const,
    setTextSpeed: () => undefined,
    darkMode: true,
    setDarkMode: () => undefined,
  };
  const appVersion = { version: '0.7.15' };
  const modLoader = {
    loadedMods: [],
    failedMods: [],
    showModLoad: false,
    setShowModLoad: () => undefined,
  };
  const vfx: VfxContextProps = {
    quality: 'high',
    setQuality: () => undefined,
    accessibilityMode: false,
    setAccessibilityMode: () => undefined,
  };
  const translation: TranslationContextProps = {
    t: (text: string) => text,
    language: 'en',
    setLanguage: () => undefined,
    setLanguageManual: () => undefined,
    languageManuallySet: false,
    availableLanguages: ['en'],
    isLoading: false,
    translationVersion: 0,
  };
  const keyState = {
    keyDown: {} as Record<string, boolean>,
    pressedSequence: [] as Array<{ key: string; timestamp: number }>,
    registerKey: () => () => undefined,
    registerKeyDown: () => () => undefined,
    registerKeyUp: () => () => undefined,
    registerAnyKeyDown: () => () => undefined,
    registerAnyKeyUp: () => () => undefined,
    registerMouseButton: () => () => undefined,
    registerMouseUp: () => () => undefined,
    registerMouseDown: () => () => undefined,
    registerMouseWheel: () => () => undefined,
    setKeyDown: () => undefined,
    setKeyUp: () => undefined,
    clearAllKeyStates: () => undefined,
  };
  const tooltipSystem = {
    getSlotRefs: () => ({
      main: { current: null },
      aux: { current: null },
    }),
    isLocked: false,
    activeTooltipIds: new Set<string>(),
    onTooltipActive: () => undefined,
    onTooltipInactive: () => undefined,
  };

  const Wrapper: React.FC<React.PropsWithChildren> = ({ children }) => (
    <SfxManagerContext.Provider value={sfxManager}>
      <MusicManagerContext.Provider value={musicManager}>
        <VfxContext.Provider value={vfx}>
          <TranslationContext.Provider value={translation}>
            <ThemeContext.Provider value={theme}>
              <AppVersionContext.Provider value={appVersion}>
                <ModLoaderContext.Provider value={modLoader}>
                  <KeyStateContext.Provider value={keyState}>
                    <TooltipSystemContext.Provider value={tooltipSystem}>
                      <TooltipDepthContext.Provider value={0}>
                        {children}
                      </TooltipDepthContext.Provider>
                    </TooltipSystemContext.Provider>
                  </KeyStateContext.Provider>
                </ModLoaderContext.Provider>
              </AppVersionContext.Provider>
            </ThemeContext.Provider>
          </TranslationContext.Provider>
        </VfxContext.Provider>
      </MusicManagerContext.Provider>
    </SfxManagerContext.Provider>
  );

  return Wrapper;
};

beforeEach(() => {
  Object.defineProperty(window, 'myFS', {
    configurable: true,
    writable: true,
    value: undefined,
  });
  // jsdom does not implement ResizeObserver; ButtonShineGlow (rendered by
  // GameIconButton) creates one in a layout effect to size its shine.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SaveCard backup discovery (issue #11632)', () => {
  it('does not synchronously probe the filesystem for backups on mount', () => {
    const myFs = buildMyFs();
    vi.stubGlobal('myFS', myFs);

    const Wrapper = buildWrappers(myFs);

    render(
      <Wrapper>
        <SaveCard save={makeSave()} setSave={vi.fn()} setPromptDelete={vi.fn()} />
      </Wrapper>,
    );

    // Issue #11632: the load-game screen dropped to 1-2 FPS for users with
    // many saves because every mount fired a sync fs.readdirSync-backed IPC
    // call (`backupFolderExists`). The backup list is only needed once the
    // player opens the restore-history menu, so mounting must not touch the
    // filesystem.
    expect(myFs.backupFolderExists).not.toHaveBeenCalled();
    expect(myFs.discoverSaveBackups).not.toHaveBeenCalled();
  });

  it('does not call backupFolderExists even when many saves mount in one batch', () => {
    const myFs = buildMyFs();
    vi.stubGlobal('myFS', myFs);

    const Wrapper = buildWrappers(myFs);

    const saves = Array.from({ length: 12 }, (_, index) =>
      makeSave({
        dbName: `save-${index}`,
        playerName: `Kai Yu ${index}`,
        createdAt: 1700000000000 + index,
      }),
    );

    render(
      <Wrapper>
        {saves.map((save) => (
          <SaveCard
            key={save.dbName}
            save={save}
            setSave={vi.fn()}
            setPromptDelete={vi.fn()}
          />
        ))}
      </Wrapper>,
    );

    expect(myFs.backupFolderExists).not.toHaveBeenCalled();
    expect(myFs.discoverSaveBackups).not.toHaveBeenCalled();
  });
});