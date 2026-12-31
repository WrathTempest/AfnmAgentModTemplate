// @vitest-environment jsdom
import React, { useContext } from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MusicManagerContext } from './AudioManagerContext';
import MusicManager from './MusicManager';

class StubBufferSource {
  buffer: object | null = null;
  loop = false;
  loopEnd = 0;
  onended: (() => void) | null = null;
  readonly connect = vi.fn();
  readonly disconnect = vi.fn();
  readonly start = vi.fn();
  readonly stop = vi.fn();
}

class StubGainNode {
  readonly gain = {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
    setTargetAtTime: vi.fn(),
  };
  readonly connect = vi.fn();
  readonly disconnect = vi.fn();
}

class StubAudioContext {
  static readonly sources: StubBufferSource[] = [];
  static readonly gains: StubGainNode[] = [];
  static currentTime = 0;

  get currentTime() {
    return StubAudioContext.currentTime;
  }
  readonly destination = {};
  readonly close = vi.fn();

  createBufferSource() {
    const source = new StubBufferSource();
    StubAudioContext.sources.push(source);
    return source;
  }

  createGain() {
    const gain = new StubGainNode();
    StubAudioContext.gains.push(gain);
    return gain;
  }

  async decodeAudioData() {
    return { duration: 60, length: 2880000, sampleRate: 48000 };
  }
}

const Controls = () => {
  const audio = useContext(MusicManagerContext);
  return (
    <>
      <button onClick={() => audio.setAmbience('market.ogg')}>Market</button>
      <button onClick={() => audio.setAmbience('sect-hall.ogg')}>Sect hall</button>
      <button onClick={() => audio.setBgm(['forest.ogg'])}>Bgm</button>
      <button
        onClick={() =>
          audio.setBgm(['forest-a.ogg', 'forest-b.ogg'], {
            shuffleLoop: true,
            preferredTrack: 'forest-a.ogg',
          })
        }
      >
        Shuffle location
      </button>
      <button onClick={() => audio.setBgmOverride(['combat.ogg'])}>Combat</button>
      <button
        onClick={() =>
          audio.setBgmOverride(['combat-a.ogg', 'combat-b.ogg'], { shuffleLoop: true })
        }
      >
        Shuffle combat
      </button>
      <button onClick={() => audio.setBgmOverride(undefined)}>ClearOverride</button>
    </>
  );
};

const settleAudioLoad = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  StubAudioContext.sources.length = 0;
  StubAudioContext.gains.length = 0;
  StubAudioContext.currentTime = 0;
  Object.defineProperty(window, 'AudioContext', {
    configurable: true,
    value: StubAudioContext,
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      arrayBuffer: async () => new ArrayBuffer(8),
    })),
  );
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('ambience crossfades (issue #8975)', () => {
  it('sets a safe loop endpoint on an affected decoded ambience buffer (issue #9952)', async () => {
    const decode = vi.spyOn(StubAudioContext.prototype, 'decodeAudioData').mockResolvedValueOnce({
      duration: 864269 / 48000,
      length: 864269,
      sampleRate: 48000,
    });
    const { getByRole } = render(
      <MusicManager bgmVolume={1} ambienceVolume={1}>
        <Controls />
      </MusicManager>,
    );

    fireEvent.click(getByRole('button', { name: 'Market' }));
    await settleAudioLoad();

    expect(StubAudioContext.sources[0].loopEnd * 48000).toBe(864268);
    decode.mockRestore();
  });

  it('releases the previous Web Audio graph after its fade completes', async () => {
    const { getByRole } = render(
      <MusicManager bgmVolume={1} ambienceVolume={1}>
        <Controls />
      </MusicManager>,
    );

    fireEvent.click(getByRole('button', { name: 'Market' }));
    await settleAudioLoad();

    const previousSource = StubAudioContext.sources[0];
    const previousGain = StubAudioContext.gains[0];
    expect(previousSource).toBeDefined();
    expect(previousGain).toBeDefined();

    fireEvent.click(getByRole('button', { name: 'Sect hall' }));
    await settleAudioLoad();

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(previousSource.stop).toHaveBeenCalledOnce();
    expect(previousSource.disconnect).toHaveBeenCalledOnce();
    expect(previousGain.disconnect).toHaveBeenCalledOnce();
    expect(previousSource.buffer).toBeNull();
  });

  it('anchors an outgoing track fade at the current playback time (issue #10258)', async () => {
    const { getByRole } = render(
      <MusicManager bgmVolume={1} ambienceVolume={1}>
        <Controls />
      </MusicManager>,
    );

    fireEvent.click(getByRole('button', { name: 'Market' }));
    await settleAudioLoad();

    const previousGain = StubAudioContext.gains[0];
    previousGain.gain.value = 0.75;
    StubAudioContext.currentTime = 10;

    fireEvent.click(getByRole('button', { name: 'Sect hall' }));
    await settleAudioLoad();

    expect(previousGain.gain.cancelScheduledValues).toHaveBeenCalledWith(10);
    expect(previousGain.gain.setValueAtTime).toHaveBeenLastCalledWith(0.75, 10);
    expect(previousGain.gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(0, 12);
  });

  it('does not decode recently used ambience again when travelling back', async () => {
    const { getByRole } = render(
      <MusicManager bgmVolume={1} ambienceVolume={1}>
        <Controls />
      </MusicManager>,
    );

    fireEvent.click(getByRole('button', { name: 'Market' }));
    await settleAudioLoad();

    fireEvent.click(getByRole('button', { name: 'Sect hall' }));
    await settleAudioLoad();
    await act(async () => {
      vi.advanceTimersByTime(100);
    });

    fireEvent.click(getByRole('button', { name: 'Market' }));
    await settleAudioLoad();

    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('shares an in-flight decode when travel returns before it finishes', async () => {
    let finishFetch = () => {};
    const response = new Promise<{ arrayBuffer: () => Promise<ArrayBuffer> }>((resolve) => {
      finishFetch = () => resolve({ arrayBuffer: async () => new ArrayBuffer(8) });
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(() => response),
    );

    const { getByRole } = render(
      <MusicManager bgmVolume={1} ambienceVolume={1}>
        <Controls />
      </MusicManager>,
    );

    fireEvent.click(getByRole('button', { name: 'Market' }));
    fireEvent.click(getByRole('button', { name: 'Sect hall' }));
    fireEvent.click(getByRole('button', { name: 'Market' }));

    expect(fetch).toHaveBeenCalledTimes(2);

    finishFetch();
    await settleAudioLoad();
  });
});

describe('BGM keeps looping after an override (issue #10771)', () => {
  it('loops a non-shuffleLoop BGM track that was paused and resumed across an override', async () => {
    const { getByRole } = render(
      <MusicManager bgmVolume={1} ambienceVolume={1}>
        <Controls />
      </MusicManager>,
    );

    fireEvent.click(getByRole('button', { name: 'Bgm' }));
    await settleAudioLoad();

    const initialSource = StubAudioContext.sources[0];
    expect(initialSource.loop).toBe(true);

    fireEvent.click(getByRole('button', { name: 'Combat' }));
    await settleAudioLoad();

    fireEvent.click(getByRole('button', { name: 'ClearOverride' }));
    await settleAudioLoad();

    const resumedSource = StubAudioContext.sources[StubAudioContext.sources.length - 1];
    expect(resumedSource).not.toBe(initialSource);
    expect(resumedSource.loop).toBe(true);
    expect(resumedSource.onended).toBeNull();
  });
});

describe('shuffled BGM overrides', () => {
  it('advances to another track and resumes the paused location playlist', async () => {
    const { getByRole } = render(
      <MusicManager bgmVolume={1} ambienceVolume={1}>
        <Controls />
      </MusicManager>,
    );

    fireEvent.click(getByRole('button', { name: 'Shuffle location' }));
    await settleAudioLoad();
    fireEvent.click(getByRole('button', { name: 'Shuffle combat' }));
    await settleAudioLoad();

    const firstCombatSource = StubAudioContext.sources[1];
    expect(firstCombatSource.loop).toBe(false);

    await act(async () => {
      vi.advanceTimersByTime(57750);
    });
    await settleAudioLoad();

    const secondCombatSource = StubAudioContext.sources[2];
    expect(secondCombatSource).toBeDefined();
    expect(secondCombatSource).not.toBe(firstCombatSource);
    expect(secondCombatSource.loop).toBe(false);
    expect(fetch).toHaveBeenCalledWith('combat-a.ogg');
    expect(fetch).toHaveBeenCalledWith('combat-b.ogg');

    fireEvent.click(getByRole('button', { name: 'ClearOverride' }));
    await settleAudioLoad();

    const resumedLocationSource = StubAudioContext.sources[StubAudioContext.sources.length - 1];
    expect(resumedLocationSource.loop).toBe(false);

    await act(async () => {
      vi.advanceTimersByTime(57750);
    });
    await settleAudioLoad();

    expect(StubAudioContext.sources.length).toBe(5);
    expect(fetch).toHaveBeenCalledWith('forest-a.ogg');
    expect(fetch).toHaveBeenCalledWith('forest-b.ogg');
  });
});
