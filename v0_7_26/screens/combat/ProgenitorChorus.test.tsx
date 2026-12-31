// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, onTestFinished, vi } from 'vitest';
import { MusicManagerContext } from '../../components/audio/AudioManagerContext';
import { progenitorSongs } from '../../data/audio/progenitorSongs';
import { musicMap } from '../../data/audio/music';
import { ProgenitorChorus } from './ProgenitorChorus';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('provides a separate English WebVTT file for every shrine recording', () => {
  const recordings = Object.entries(musicMap)
    .filter(([name]) => name.startsWith('Progenitor'))
    .flatMap(([, urls]) => urls);
  expect([...progenitorSongs.keys()].sort()).toEqual(recordings.sort());
  expect(new Set(progenitorSongs.values()).size).toBe(recordings.length);
  for (const url of progenitorSongs.values()) expect(url).toMatch(/\.en\.vtt/);
});

it('follows the audible track through loading, instrumental gaps and loop wraparound', () => {
  vi.useFakeTimers();
  class Cue {
    constructor(
      readonly startTime: number,
      readonly endTime: number,
      readonly text: string,
    ) {}
  }
  vi.stubGlobal('VTTCue', Cue);
  const track = {
    mode: 'disabled',
    cues: [new Cue(1, 3, 'First verse'), new Cue(5, 7, 'Refrain')],
  };
  // jsdom has no text track implementation.
  const descriptor = Object.getOwnPropertyDescriptor(HTMLTrackElement.prototype, 'track');
  Object.defineProperty(HTMLTrackElement.prototype, 'track', {
    configurable: true,
    get: () => track,
  });
  onTestFinished(() => {
    if (descriptor) Object.defineProperty(HTMLTrackElement.prototype, 'track', descriptor);
    else Reflect.deleteProperty(HTMLTrackElement.prototype, 'track');
  });
  let time: number | undefined;
  const url = 'song.mp3';
  const getBgmPosition = vi.fn((track: string) => (track === url ? time : undefined));
  render(
    <MusicManagerContext.Provider
      value={{
        getBgmPosition,
        setBgm: vi.fn(),
        setBgmOverride: vi.fn(),
        setAmbience: vi.fn(),
        setAmbienceOverlay: vi.fn(),
      }}
    >
      <ProgenitorChorus url={url} subtitleUrl="song.en.vtt" />
    </MusicManagerContext.Provider>,
  );
  const advance = (position: number | undefined) => {
    time = position;
    act(() => vi.advanceTimersByTime(100));
  };
  expect(screen.queryByText('First verse')).toBeNull();
  advance(1);
  expect(screen.getByText('First verse')).toBeTruthy();
  advance(3);
  expect(screen.queryByText('First verse')).toBeNull();
  advance(5);
  expect(screen.getByText('Refrain')).toBeTruthy();
  advance(1);
  expect(screen.getByText('First verse')).toBeTruthy();
  advance(undefined);
  expect(screen.queryByText('First verse')).toBeNull();
});
