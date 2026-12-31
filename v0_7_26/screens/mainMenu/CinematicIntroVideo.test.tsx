// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  VolumeManagerContext,
  type VolumeManagerContextProps,
} from '../../components/audio/AudioManagerContext';
import {
  TranslationContext,
  type TranslationContextProps,
} from '../../components/contexts/translation/translationContext';
import { CinematicIntroVideo, type CinematicIntroVideoHandle } from './CinematicIntroVideo';

interface TestContext {
  onComplete: ReturnType<typeof vi.fn>;
  setMusicDucked: ReturnType<typeof vi.fn>;
  setActive: (active: boolean) => void;
  start: () => void;
  video: HTMLVideoElement;
}

const subtitleBlobs: Blob[] = [];

const readBlob = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsText(blob);
  });

const renderCinematic = (
  translationOverrides: Partial<TranslationContextProps> = {},
): TestContext => {
  const onComplete = vi.fn();
  const setMusicDucked = vi.fn();
  const cinematicRef = React.createRef<CinematicIntroVideoHandle>();
  const context: VolumeManagerContextProps = {
    masterVolume: 0.4,
    setMasterVolume: () => {},
    bgmVolume: 1,
    setBgmVolume: () => {},
    ambienceVolume: 1,
    setAmbienceVolume: () => {},
    fxVolume: 1,
    setFxVolume: () => {},
    muteWhenUnfocused: false,
    setMuteWhenUnfocused: () => {},
    muteItemSounds: false,
    setMuteItemSounds: () => {},
    musicDucked: false,
    setMusicDucked,
  };
  const translationContext: TranslationContextProps = {
    t: (english) => english,
    language: 'en',
    setLanguage: () => {},
    setLanguageManual: () => {},
    languageManuallySet: false,
    availableLanguages: ['en'],
    isLoading: false,
    translationVersion: 1,
    ...translationOverrides,
  };

  const view = (active: boolean) => (
    <TranslationContext.Provider value={translationContext}>
      <VolumeManagerContext.Provider value={context}>
        <CinematicIntroVideo ref={cinematicRef} active={active} onComplete={onComplete} />
      </VolumeManagerContext.Provider>
    </TranslationContext.Provider>
  );
  const rendered = render(view(false));
  const video = rendered.container.querySelector('video');
  if (!video) {
    throw new Error('cinematic video did not render');
  }

  return {
    onComplete,
    setMusicDucked,
    setActive: (active) => rendered.rerender(view(active)),
    start: () => cinematicRef.current?.play(),
    video,
  };
};

beforeEach(() => {
  subtitleBlobs.length = 0;
  vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockReturnValue('probably');
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn((blob: Blob) => {
      subtitleBlobs.push(blob);
      return `blob:cinematic-subtitles-${subtitleBlobs.length}`;
    }),
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('CinematicIntroVideo', () => {
  it('preloads the selected codec, first-frame poster, and native subtitle track while inactive', async () => {
    vi.stubGlobal('navigator', {});
    vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockImplementation((type) =>
      type.includes('mp4') ? 'probably' : '',
    );
    const { video } = renderCinematic();

    expect(video.preload).toBe('auto');
    expect(video.poster).toMatch(/CinematicTrailer-poster\.webp$/);
    expect(video.volume).toBe(0.4);
    await waitFor(() => expect(video.src).toMatch(/CinematicTrailer-h264\.mp4$/));
    await waitFor(() =>
      expect(video.querySelector('track')?.src).toBe('blob:cinematic-subtitles-1'),
    );
    const track = video.querySelector('track');
    expect(track?.kind).toBe('subtitles');
    expect(track?.default).toBe(true);
    expect(video.parentElement?.style.visibility).toBe('hidden');
  });

  it('hands Chromium a translated VTT after the selected language finishes loading', async () => {
    const german = 'Die Urahnen erschufen unsere Welt, und ihre Namen leben ewig fort.';
    const { video } = renderCinematic({
      language: 'de',
      availableLanguages: ['en', 'de'],
      translationVersion: 2,
      t: (english) =>
        english === 'The progenitors made our world, and their names live on forever.'
          ? german
          : english,
    });

    await waitFor(() =>
      expect(video.querySelector('track')?.src).toBe('blob:cinematic-subtitles-1'),
    );
    expect(subtitleBlobs).toHaveLength(1);
    await expect(readBlob(subtitleBlobs[0])).resolves.toContain(german);
  });

  it('starts the already-mounted video once when activated without resetting its media pipeline', async () => {
    const { setActive, setMusicDucked, start, video } = renderCinematic();
    const play = vi.fn(() => Promise.resolve());
    const pause = vi.fn();
    const load = vi.fn();
    Object.defineProperties(video, {
      currentTime: { configurable: true, writable: true, value: 0 },
      load: { configurable: true, value: load },
      pause: { configurable: true, value: pause },
      play: { configurable: true, value: play },
    });

    await act(async () => {
      setActive(true);
      start();
      await Promise.resolve();
    });

    expect(video.parentElement?.style.visibility).toBe('visible');
    expect(play).toHaveBeenCalledTimes(1);
    expect(pause).not.toHaveBeenCalled();
    expect(load).not.toHaveBeenCalled();
    expect(video.currentTime).toBe(0);
    expect(setMusicDucked).toHaveBeenCalledWith(true);
  });

  it('leaves buffering and playback events entirely to the native media element', async () => {
    const { onComplete, setActive, start, video } = renderCinematic();
    const play = vi.fn(() => Promise.resolve());
    const pause = vi.fn();
    const load = vi.fn();
    Object.defineProperties(video, {
      load: { configurable: true, value: load },
      pause: { configurable: true, value: pause },
      play: { configurable: true, value: play },
    });

    await act(async () => {
      setActive(true);
      start();
      await Promise.resolve();
    });
    fireEvent.waiting(video);
    fireEvent.stalled(video);
    fireEvent.timeUpdate(video);

    expect(play).toHaveBeenCalledTimes(1);
    expect(pause).not.toHaveBeenCalled();
    expect(load).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('advances exactly once when native playback reaches the end', async () => {
    const { onComplete, setActive, start, video } = renderCinematic();
    Object.defineProperty(video, 'play', {
      configurable: true,
      value: vi.fn(() => Promise.resolve()),
    });

    await act(async () => {
      setActive(true);
      start();
      await Promise.resolve();
    });
    fireEvent.ended(video);
    fireEvent.ended(video);

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('arms skip on the first click and stops playback on the second click', async () => {
    const { onComplete, setActive, start, video } = renderCinematic();
    const play = vi.fn(() => Promise.resolve());
    const pause = vi.fn();
    Object.defineProperties(video, {
      pause: { configurable: true, value: pause },
      play: { configurable: true, value: play },
    });

    await act(async () => {
      setActive(true);
      start();
      await Promise.resolve();
    });
    const fullscreenSurface = video.parentElement;
    if (!fullscreenSurface) {
      throw new Error('cinematic surface did not render');
    }
    fireEvent.click(fullscreenSurface);
    expect(fullscreenSurface.textContent).toContain('Click again to skip');
    expect(pause).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();

    fireEvent.click(fullscreenSurface);
    fireEvent.ended(video);

    expect(pause).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
