// @vitest-environment jsdom
import React, { useContext, useEffect, useRef } from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SfxManager from './SfxManager';
import { SfxManagerContext } from './AudioManagerContext';
import type { CancelSound, SfxSequenceEntry } from '../../types/combatAudio';
import { combatMix } from '../../data/audio/combatMix';
import { SfxMixer } from './SfxMixer';

class StubParam {
  value = 0;
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
  cancelAndHoldAtTime = vi.fn();
  setTargetAtTime = vi.fn();
  setValueCurveAtTime = vi.fn();
}
class StubNode {
  connect = vi.fn();
  disconnect = vi.fn();
}
class StubSource extends StubNode {
  buffer: object | null = null;
  playbackRate = new StubParam();
  onended: (() => void) | null = null;
  start = vi.fn();
  stop = vi.fn();
}
class StubGain extends StubNode {
  gain = Object.assign(new StubParam(), { value: 1 });
}
class StubCompressor extends StubNode {
  threshold = new StubParam();
  knee = new StubParam();
  ratio = new StubParam();
  attack = new StubParam();
  release = new StubParam();
}
class StubContext {
  static instances: StubContext[] = [];
  currentTime = 1;
  state = 'running';
  destination = new StubNode();
  sources: StubSource[] = [];
  gains: StubGain[] = [];
  decodeAudioData = vi.fn(async () => ({
    duration: 0.5,
    sampleRate: 48000,
    length: 24000,
    numberOfChannels: 2,
    getChannelData: () => new Float32Array(24000).fill(0.1),
  }));
  resume = vi.fn(async () => {});
  close = vi.fn(async () => {});
  constructor() {
    StubContext.instances.push(this);
  }
  createGain() {
    const node = new StubGain();
    this.gains.push(node);
    return node;
  }
  createBufferSource() {
    const node = new StubSource();
    this.sources.push(node);
    return node;
  }
  createDynamicsCompressor() {
    return new StubCompressor();
  }
  createStereoPanner() {
    return { ...new StubNode(), pan: new StubParam() };
  }
}

const fetchAudio = vi.fn(async (_file: string) => new Response(new ArrayBuffer(16)));
const settle = async () => {
  await act(async () => {
    for (let i = 0; i < 12; i++) await Promise.resolve();
  });
};
function Controls() {
  const audio = useContext(SfxManagerContext);
  const cancelRef = useRef<CancelSound | undefined>(undefined);
  const releaseRef = useRef<(() => void) | undefined>(undefined);
  const sequence = (delay: number) => {
    const cancel = audio.playSfxSequence?.([
      { file: 'body.ogg', volume: 0.5, options: { bus: 'combat', delay, layer: 'body' } },
      {
        file: 'tail.ogg',
        volume: 0.3,
        options: { bus: 'combat', delay: delay + 0.3, layer: 'tail' },
      },
    ]);
    if (typeof cancel === 'function') cancelRef.current = cancel;
  };
  return (
    <>
      <button onClick={() => audio.preloadSfx?.(['cast.ogg'])}>Preload</button>
      <button onClick={() => audio.preloadSfx?.(['support.ogg', 'attack.ogg'])}>
        Preload priority cues
      </button>
      <button
        onClick={() =>
          audio.playSfx('support.ogg', false, 0.2, { bus: 'combat', group: 'combat:support' })
        }
      >
        Play support cue
      </button>
      <button
        onClick={() =>
          audio.playSfx('attack.ogg', false, 0.5, { bus: 'combat', group: 'combat:impact' })
        }
      >
        Play attack cue
      </button>
      <button
        onClick={() =>
          audio.playSfx('attack.ogg', false, 0.5, {
            bus: 'combat',
            group: 'combat:impact',
            delay: 0.3,
          })
        }
      >
        Play charged attack cue
      </button>
      <button onClick={() => audio.stopCombatSfx?.()}>Leave combat</button>
      <button
        onClick={() =>
          audio.playSfxSequence?.(
            [{ file: 'cast.ogg', volume: 0.5, options: { bus: 'combat' } }],
            'shared release',
          )
        }
      >
        Play shared cue
      </button>
      <button
        onClick={() => {
          void audio.prepareSfx?.(['cast.ogg']);
        }}
      >
        Prepare
      </button>
      <button
        onClick={() => {
          releaseRef.current = audio.retainSfx?.(['cast.ogg']);
        }}
      >
        Retain
      </button>
      <button onClick={() => releaseRef.current?.()}>Release</button>
      <button onClick={() => audio.preloadSfx?.(['body.ogg', 'tail.ogg'])}>Preload sequence</button>
      <button onClick={() => sequence(0)}>Play sequence</button>
      <button onClick={() => sequence(0.2)}>Play queued sequence</button>
      <button
        onClick={() =>
          audio.playSfxSequence?.(
            [0, 0.02, 0.06, 0.08, 0.12, 0.14, 0.24, 0.6].map((delay): SfxSequenceEntry => ({
              file: 'hit.ogg',
              volume: 0.2,
              options: {
                bus: 'combat',
                group: 'hit',
                delay,
                contactAt: 0,
                limit: { maxVoices: 3, minInterval: 0.04 },
              },
            })),
          )
        }
      >
        Play capped contacts
      </button>
      <button
        onClick={() =>
          audio.playSfxSequence?.(
            [0.4, 0, 1].map((delay): SfxSequenceEntry => ({
              file: 'hit.ogg',
              volume: 0.2,
              options: {
                bus: 'combat',
                group: 'hit',
                delay,
                limit: { maxVoices: 1, minInterval: 0 },
              },
            })),
          )
        }
      >
        Play out of order contacts
      </button>
      <button
        onClick={() => {
          const cancel = audio.playSfxSequence?.([
            { file: 'body.ogg', volume: 0.5, options: { bus: 'combat' } },
            {
              file: 'tail.ogg',
              volume: 0.5,
              options: { bus: 'combat', layer: 'tail', delay: 0.3 },
            },
            {
              file: 'hit.ogg',
              volume: 0.5,
              options: { bus: 'combat', mixGroup: 'contact', delay: 0.3 },
            },
            {
              file: 'hit.ogg',
              volume: 0.5,
              options: { bus: 'combat', mixGroup: 'contact', delay: 0.4 },
            },
          ]);
          if (typeof cancel === 'function') cancelRef.current = cancel;
        }}
      >
        Play contact sequence
      </button>
      <button
        onClick={() => {
          const cancel = audio.playSfx('cast.ogg', false, 0.5, {
            bus: 'combat',
            group: 'cast',
            minInterval: 0.25,
          });
          if (typeof cancel === 'function') cancelRef.current = cancel;
        }}
      >
        Play
      </button>
      <button onClick={() => cancelRef.current?.(true)}>Finish active tail</button>
      <button
        onClick={() => {
          const cancel = audio.playSfx('pending.ogg', false, 1, { bus: 'combat', delay: 0.5 });
          if (typeof cancel === 'function') cancel();
        }}
      >
        Cancel pending
      </button>
    </>
  );
}

function SequenceControl({ entries }: { entries: readonly SfxSequenceEntry[] }) {
  const audio = useContext(SfxManagerContext);
  return <button onClick={() => audio.playSfxSequence?.(entries)}>Play test sequence</button>;
}
beforeEach(() => {
  StubContext.instances = [];
  fetchAudio.mockReset().mockImplementation(async () => new Response(new ArrayBuffer(16)));
  vi.stubGlobal('AudioContext', StubContext);
  vi.stubGlobal('fetch', fetchAudio);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SFX manager integration', () => {
  it('cancels a separate support cue before it becomes audible when an attack follows', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload priority cues'));
    await settle();
    fireEvent.click(view.getByText('Play support cue'));
    fireEvent.click(view.getByText('Play attack cue'));
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(2);
    const [support, attack] = context.sources;
    expect(support.start).toHaveBeenCalledWith(1 + combatMix.supportLead, 0, 0.5);
    expect(support.stop.mock.calls[0][0]).toBeLessThan(support.start.mock.calls[0][0]);
    expect(attack.stop).not.toHaveBeenCalled();
  });

  it('omits support cues while an attack from another sequence is playing', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload priority cues'));
    await settle();
    fireEvent.click(view.getByText('Play attack cue'));
    fireEvent.click(view.getByText('Play support cue'));
    expect(StubContext.instances[0].sources).toHaveLength(1);
  });

  it('cancels pending support immediately when a charged attack is queued separately', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload priority cues'));
    await settle();
    fireEvent.click(view.getByText('Play support cue'));
    fireEvent.click(view.getByText('Play charged attack cue'));
    const [support, attack] = StubContext.instances[0].sources;
    expect(support.stop.mock.calls[0][0]).toBeLessThan(support.start.mock.calls[0][0]);
    expect(attack.start.mock.calls[0][0]).toBe(1.3);
  });

  it('plays standalone support cues in full when no attack overlaps', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play support cue'));
    await settle();
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(1);
    expect(context.sources[0].start).toHaveBeenCalledWith(1 + combatMix.supportLead, 0, 0.5);
    expect(context.sources[0].stop).not.toHaveBeenCalled();
  });

  it('limits overlapping hit accents without delaying them or blocking distinct spells', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play capped contacts'));
    await settle();
    const context = StubContext.instances[0];
    expect(context.sources.map((source) => source.start.mock.calls[0][0])).toEqual([
      1, 1.06, 1.12, 1.6,
    ]);
    fireEvent.click(view.getByText('Play capped contacts'));
    await settle();
    expect(context.sources).toHaveLength(4);
    fireEvent.click(view.getByText('Play'));
    await settle();
    expect(context.sources).toHaveLength(5);
    expect(context.sources.every((source) => !source.stop.mock.calls.length)).toBe(true);
    context.currentTime = 2.2;
    fireEvent.click(view.getByText('Play capped contacts'));
    await settle();
    expect(context.sources).toHaveLength(9);
  });

  it('respects the hit voice cap when an earlier contact is scheduled after a future one', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play out of order contacts'));
    await settle();
    const context = StubContext.instances[0];
    expect(context.sources.map((source) => source.start.mock.calls[0][0])).toEqual([1.4, 2]);
  });

  it('prepares required combat audio from a child mount even while muted', async () => {
    const ready = vi.fn();
    function PrepareOnMount() {
      const audio = useContext(SfxManagerContext);
      useEffect(() => {
        void audio.prepareSfx?.(['required.ogg']).then(ready);
      }, [audio.prepareSfx]);
      return null;
    }
    render(
      <SfxManager fxVolume={0}>
        <PrepareOnMount />
      </SfxManager>,
    );
    await settle();
    expect(fetchAudio.mock.calls.filter(([file]) => file === 'required.ogg')).toHaveLength(1);
    expect(ready).toHaveBeenCalledOnce();
    expect(StubContext.instances[0].sources).toHaveLength(0);
    expect(StubContext.instances[0].resume).not.toHaveBeenCalled();
  });

  it('retains prepared fight audio through idle eviction and releases it afterwards', async () => {
    vi.useFakeTimers();
    try {
      const view = render(
        <SfxManager fxVolume={1}>
          <Controls />
        </SfxManager>,
      );
      fireEvent.click(view.getByText('Retain'));
      fireEvent.click(view.getByText('Prepare'));
      await settle();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(120000);
      });
      fireEvent.click(view.getByText('Prepare'));
      await settle();
      expect(fetchAudio.mock.calls.filter(([file]) => file === 'cast.ogg')).toHaveLength(1);
      fireEvent.click(view.getByText('Release'));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(90000);
      });
      fireEvent.click(view.getByText('Prepare'));
      await settle();
      expect(fetchAudio.mock.calls.filter(([file]) => file === 'cast.ogg')).toHaveLength(2);
      view.unmount();
    } finally {
      vi.useRealTimers();
    }
  });
  it('lets contact hits duck the spell decay while keeping every part in the cue lifecycle', async () => {
    const play = vi.spyOn(SfxMixer.prototype, 'play');
    try {
      const view = render(
        <SfxManager fxVolume={1}>
          <Controls />
        </SfxManager>,
      );
      fireEvent.click(view.getByText('Play contact sequence'));
      await settle();
      const calls = play.mock.calls;
      expect(calls).toHaveLength(4);
      const body = calls.find((call) => call[5] === 'body.ogg');
      const tail = calls.find((call) => call[5] === 'tail.ogg');
      const hits = calls.filter((call) => call[5] === 'hit.ogg');
      expect(body?.[6]).toBe(tail?.[6]);
      expect(hits[0][6]).toBe(hits[1][6]);
      expect(body?.[6]).not.toBe(hits[0][6]);
      expect(body?.[7]).toBeDefined();
      expect([tail, ...hits].every((call) => call?.[7] === body?.[7])).toBe(true);
      const context = StubContext.instances[0];
      const tailMix = context.gains[4 + 2 * calls.findIndex((call) => call === tail)].gain;
      expect(tailMix.linearRampToValueAtTime.mock.calls.some(([gain]) => gain < 0.9)).toBe(true);
      context.currentTime = 1.1;
      fireEvent.click(view.getByText('Finish active tail'));
      expect(context.sources.every((source) => source.stop.mock.calls.length === 0)).toBe(true);
    } finally {
      play.mockRestore();
    }
  });
  it('plays contacts on time while another recording in their sequence is still loading', async () => {
    let releaseTail: (() => void) | undefined;
    fetchAudio.mockImplementation(async (file) => {
      if (file === 'tail.ogg')
        await new Promise<void>((resolve) => {
          releaseTail = resolve;
        });
      return new Response(new ArrayBuffer(16));
    });
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play contact sequence'));
    await settle();
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(3);
    expect(context.sources.map((source) => source.start.mock.calls[0][0])).toEqual([1, 1.3, 1.4]);
    context.currentTime = 1.35;
    fireEvent.click(view.getByText('Finish active tail'));
    releaseTail?.();
    await settle();
    expect(context.sources).toHaveLength(4);
    expect(context.sources[3].start).toHaveBeenCalledWith(
      1.35,
      expect.closeTo(0.05, 8),
      expect.closeTo(0.45, 8),
    );
    expect(context.sources.every((source) => source.stop.mock.calls.length === 0)).toBe(true);
  });
  it('preserves a queued decay when the visual ends after its body starts', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload sequence'));
    await settle();
    fireEvent.click(view.getByText('Play sequence'));
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(2);
    expect(context.sources[1].start).toHaveBeenCalledWith(1.3, 0, 0.5);
    context.currentTime = 1.1;
    fireEvent.click(view.getByText('Finish active tail'));
    expect(context.sources.every((source) => source.stop.mock.calls.length === 0)).toBe(true);
    view.unmount();
    expect(context.sources.every((source) => source.stop.mock.calls.length === 1)).toBe(true);
  });

  it('cancels both body and decay when their cue has not begun', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload sequence'));
    await settle();
    fireEvent.click(view.getByText('Play queued sequence'));
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(2);
    expect(context.gains[3].gain.value).toBe(0);
    expect(context.gains[5].gain.value).toBe(0);
    fireEvent.click(view.getByText('Finish active tail'));
    expect(context.sources.every((source) => source.stop.mock.calls.length === 1)).toBe(true);
  });

  it('keeps the body-to-decay timing intact when a tail loads slowly', async () => {
    let releaseTail: (() => void) | undefined;
    fetchAudio.mockImplementation(async (file) => {
      if (file === 'tail.ogg')
        await new Promise<void>((resolve) => {
          releaseTail = resolve;
        });
      return new Response(new ArrayBuffer(16));
    });
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play sequence'));
    await settle();
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(1);
    context.currentTime = 1.4;
    expect(releaseTail).toBeDefined();
    releaseTail?.();
    await settle();
    expect(context.sources).toHaveLength(2);
    expect(context.sources[0].start).toHaveBeenCalledWith(1, 0, 0.5);
    expect(context.sources[1].start).toHaveBeenCalledWith(
      1.4,
      expect.closeTo(0.1, 8),
      expect.closeTo(0.4, 8),
    );
  });

  it('does not leave an orphaned tail when an unready cue is cancelled', async () => {
    let releaseTail: (() => void) | undefined;
    fetchAudio.mockImplementation(async (file) => {
      if (file === 'tail.ogg')
        await new Promise<void>((resolve) => {
          releaseTail = resolve;
        });
      return new Response(new ArrayBuffer(16));
    });
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play sequence'));
    await settle();
    fireEvent.click(view.getByText('Leave combat'));
    releaseTail?.();
    await settle();
    expect(StubContext.instances[0].sources).toHaveLength(1);
    expect(StubContext.instances[0].sources[0].stop).toHaveBeenCalledOnce();
  });

  it('plays one audio sequence for many visual copies and releases its key between fights', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    for (let i = 0; i < 25; i++) fireEvent.click(view.getByText('Play shared cue'));
    await settle();
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(1);
    fireEvent.click(view.getByText('Leave combat'));
    expect(context.sources[0].stop).toHaveBeenCalledOnce();
    fireEvent.click(view.getByText('Play shared cue'));
    await settle();
    expect(context.sources).toHaveLength(2);
  });

  it('does not start a pending combat recording after leaving its scope', async () => {
    let resolveFetch: (() => void) | undefined;
    fetchAudio.mockImplementation(async (file) => {
      if (file === 'cast.ogg')
        await new Promise<void>((resolve) => {
          resolveFetch = resolve;
        });
      return new Response(new ArrayBuffer(16));
    });
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play shared cue'));
    await settle();
    fireEvent.click(view.getByText('Leave combat'));
    resolveFetch?.();
    await settle();
    expect(StubContext.instances[0].sources).toHaveLength(0);
  });

  it('cancels an unstarted cue when only active playback was allowed to finish', async () => {
    let resolveFetch: (() => void) | undefined;
    fetchAudio.mockImplementation(async (file) => {
      if (file === 'cast.ogg')
        await new Promise<void>((resolve) => {
          resolveFetch = resolve;
        });
      return new Response(new ArrayBuffer(16));
    });
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play'));
    await settle();
    fireEvent.click(view.getByText('Finish active tail'));
    resolveFetch?.();
    await settle();
    expect(StubContext.instances[0].sources).toHaveLength(0);
  });

  it('drops an expired decay instead of starting it after its recording finished', async () => {
    let releaseTail: (() => void) | undefined;
    fetchAudio.mockImplementation(async (file) => {
      if (file === 'tail.ogg')
        await new Promise<void>((resolve) => {
          releaseTail = resolve;
        });
      return new Response(new ArrayBuffer(16));
    });
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play sequence'));
    await settle();
    const context = StubContext.instances[0];
    context.currentTime = 2;
    releaseTail?.();
    await settle();
    expect(context.sources).toHaveLength(1);
  });

  it('keeps cold spell bodies on the original cue clock while contacts play independently', async () => {
    let releaseBody: (() => void) | undefined;
    fetchAudio.mockImplementation(async (file) => {
      if (file === 'body.ogg')
        await new Promise<void>((resolve) => {
          releaseBody = resolve;
        });
      return new Response(new ArrayBuffer(16));
    });
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play contact sequence'));
    await settle();
    const context = StubContext.instances[0];
    expect(context.sources).toHaveLength(2);
    context.currentTime = 1.4;
    releaseBody?.();
    await settle();
    expect(context.sources).toHaveLength(4);
    expect(context.sources[2].start).toHaveBeenCalledWith(
      1.4,
      expect.closeTo(0.4, 8),
      expect.closeTo(0.1, 8),
    );
    expect(context.sources[3].start).toHaveBeenCalledWith(
      1.4,
      expect.closeTo(0.1, 8),
      expect.closeTo(0.4, 8),
    );
  });

  it('refreshes a live mix in bounded windows and stops its timer on disposal', async () => {
    vi.useFakeTimers();
    try {
      const view = render(
        <SfxManager fxVolume={1}>
          <Controls />
        </SfxManager>,
      );
      fireEvent.click(view.getByText('Play'));
      await settle();
      const context = StubContext.instances[0];
      const firstMix = context.gains[4].gain;
      expect(firstMix.linearRampToValueAtTime.mock.calls.at(-1)?.[1]).toBeCloseTo(1.4);
      const count = firstMix.cancelAndHoldAtTime.mock.calls.length;
      context.currentTime = 1.2;
      await act(async () => {
        await vi.advanceTimersByTimeAsync(200);
      });
      expect(firstMix.cancelAndHoldAtTime.mock.calls.length).toBeGreaterThan(count);
      expect(firstMix.linearRampToValueAtTime.mock.calls.at(-1)?.[1]).toBeCloseTo(1.5);
      view.unmount();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('uses foreground duel gain without changing user or cue volume', async () => {
    const view = render(
      <SfxManager fxVolume={0.46}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play'));
    await settle();
    const context = StubContext.instances[0];
    const [master, combat, output, voice] = context.gains;
    expect(master.gain.value).toBe(0.46);
    expect(combat.gain.value).toBe(combatMix.duelGain);
    expect(combat.gain.value).toBeGreaterThan(combatMix.gain);
    expect(combat.connect).toHaveBeenCalledWith(master);
    expect(output.gain.value).toBe(combatMix.outputGain);
    expect(output.connect).toHaveBeenCalledWith(context.destination);
    expect(voice.gain.value).toBe(0);
    expect(voice.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.5, 1.003);
  });
  it('revises live combat envelopes safely when attacks arrive on successive ticks', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload'));
    await settle();
    const context = StubContext.instances[0];
    fireEvent.click(view.getByText('Play'));
    await settle();
    const firstMix = context.gains[4].gain;
    const ramps = firstMix.linearRampToValueAtTime.mock.calls.length;
    // A duplicate is suppressed, then a later attack revises the envelope.
    fireEvent.click(view.getByText('Play'));
    await settle();
    context.currentTime += 0.1;
    fireEvent.click(view.getByText('Play'));
    await settle();
    expect(context.sources).toHaveLength(2);
    expect(firstMix.cancelAndHoldAtTime).toHaveBeenLastCalledWith(1.1);
    expect(firstMix.linearRampToValueAtTime.mock.calls.length).toBeGreaterThan(ramps);
    expect(firstMix.setValueCurveAtTime).not.toHaveBeenCalled();
    expect(context.sources.every((source) => source.stop.mock.calls.length === 0)).toBe(true);
  });
  it('collapses a burst of identical combat recordings without stopping the audible copy', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload'));
    await settle();
    const context = StubContext.instances[0];
    for (let i = 0; i < 100; i++) fireEvent.click(view.getByText('Play'));
    expect(context.sources).toHaveLength(1);
    expect(context.sources.every((source) => source.start.mock.calls.length === 1)).toBe(true);
    expect(context.sources.every((source) => source.stop.mock.calls.length === 0)).toBe(true);
  });

  it.each(['UI', 'combat'])(
    'collapses %s copies despite different groups, pitch and pan',
    async (mode) => {
      const entries = Array.from({ length: 10 }, (_, index): SfxSequenceEntry => ({
        file: 'copies.ogg',
        volume: 0.5,
        options: {
          bus: mode === 'combat' ? 'combat' : undefined,
          group: `unit-${index}`,
          playbackRate: 0.9 + index * 0.02,
          pan: index / 10 - 0.5,
        },
      }));
      const view = render(
        <SfxManager fxVolume={1}>
          <SequenceControl entries={entries} />
        </SfxManager>,
      );
      fireEvent.click(view.getByText('Play test sequence'));
      await settle();
      expect(StubContext.instances[0].sources).toHaveLength(1);
    },
  );

  it('deduplicates future hits scheduled out of order and allows another at the interval boundary', async () => {
    const entries = [0.4, 0.42, 0, 0.02, 0.1, 0.12, 0.45].map((delay): SfxSequenceEntry => ({
      file: 'copies.ogg',
      volume: 0.5,
      options: { bus: 'combat', delay },
    }));
    const view = render(
      <SfxManager fxVolume={1}>
        <SequenceControl entries={entries} />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play test sequence'));
    await settle();
    expect(StubContext.instances[0].sources.map((source) => source.start.mock.calls[0][0])).toEqual(
      [1.4, 1, 1.1, 1.45],
    );
  });

  it('preserves different recordings, body/tail layers and distinct sections of a recording', async () => {
    const options = { bus: 'combat', group: 'shared' } satisfies SfxSequenceEntry['options'];
    const entries: SfxSequenceEntry[] = [
      { file: 'spell.ogg', volume: 0.5, options },
      { file: 'hit.ogg', volume: 0.5, options },
      { file: 'spell.ogg', volume: 0.3, options: { ...options, layer: 'tail' } },
      { file: 'spell.ogg', volume: 0.5, options: { ...options, offset: 0.2 } },
    ];
    const view = render(
      <SfxManager fxVolume={1}>
        <SequenceControl entries={entries} />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play test sequence'));
    await settle();
    expect(StubContext.instances[0].sources).toHaveLength(4);
  });
  it('allows active sound tails to finish when their visual cue is removed', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play'));
    await settle();
    const source = StubContext.instances[0].sources[0];
    fireEvent.click(view.getByText('Finish active tail'));
    expect(source.stop).not.toHaveBeenCalled();
    view.unmount();
    expect(source.stop).toHaveBeenCalledOnce();
  });
  it('shares a pending fetch/decode between preload and simultaneous emitters', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    await settle();
    const context = StubContext.instances[0];
    const decoded = context.decodeAudioData.mock.calls.length;
    fireEvent.click(view.getByText('Preload'));
    fireEvent.click(view.getByText('Play'));
    fireEvent.click(view.getByText('Play'));
    await settle();
    expect(fetchAudio.mock.calls.filter(([file]) => file === 'cast.ogg')).toHaveLength(1);
    expect(context.decodeAudioData.mock.calls.length - decoded).toBe(1);
    expect(context.sources).toHaveLength(1);
    expect(context.sources.every((source) => source.start.mock.calls.length === 1)).toBe(true);
  });

  it('does not play a cancelled sound after its asynchronous load finishes', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Cancel pending'));
    await settle();
    expect(StubContext.instances[0].sources).toHaveLength(0);
  });

  it('changes volume on active voices without recreating the audio context', async () => {
    const view = render(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Play'));
    await settle();
    view.rerender(
      <SfxManager fxVolume={0}>
        <Controls />
      </SfxManager>,
    );
    const context = StubContext.instances[0];
    expect(StubContext.instances).toHaveLength(1);
    expect(context.gains[0].gain.setTargetAtTime).toHaveBeenLastCalledWith(0, 1, 0.015);
    view.unmount();
    expect(context.sources[0].stop).toHaveBeenCalled();
    expect(context.close).toHaveBeenCalledOnce();
  });

  it('retains muted preload requests and loads them when sound is enabled', async () => {
    const view = render(
      <SfxManager fxVolume={0}>
        <Controls />
      </SfxManager>,
    );
    fireEvent.click(view.getByText('Preload'));
    await settle();
    expect(fetchAudio.mock.calls.filter(([file]) => file === 'cast.ogg')).toHaveLength(0);
    view.rerender(
      <SfxManager fxVolume={1}>
        <Controls />
      </SfxManager>,
    );
    await settle();
    expect(fetchAudio.mock.calls.filter(([file]) => file === 'cast.ogg')).toHaveLength(1);
  });
});
