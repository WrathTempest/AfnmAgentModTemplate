// @vitest-environment jsdom
import { act, cleanup, render, renderHook } from '@testing-library/react';
import { useContext } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AnimationQueueContext, useAnimationQueueManager } from '../useAnimationQueue';
import {
  SfxManagerContext,
  type SfxManagerContextProps,
} from '../../../components/audio/AudioManagerContext';
import { VfxContext, type VfxQuality } from '../../../components/contexts/vfx/vfxContext';
import {
  playTechniqueSound,
  useQueuedTechniqueVfx,
  type PlaybackOptions,
} from './useQueuedTechniqueVfx';
import type { CombatVfxCue } from '../../../types/combatVfx';
import { ActionSpriteCommands, type acquireActionSpriteRenderer } from './actionSpriteRenderer';
import { meridianLightningVfx } from '../../../data/vfx/actions/meridian-lightning';
import { whiteMantleVfx } from '../../../data/vfx/actions/white-mantle';
import { razorVfx } from '../../../data/vfx/techniques/razor';
import { blossomAudio } from '../../../data/audio/combat/blossom';
import type { TechniqueVfx, VfxAction } from '../../../types/vfx';
import type { drawVfxAction } from './vfxRenderer';

const art = vi.hoisted(() => ({
  ensure: vi.fn(async () => {}),
  draw: vi.fn<typeof drawVfxAction>(),
}));
const backend = vi.hoisted(() => ({ acquire: vi.fn<typeof acquireActionSpriteRenderer>() }));
vi.mock('./vfxRenderer', () => ({ ensureActionArt: art.ensure, drawVfxAction: art.draw }));
vi.mock('./actionSpriteRenderer', async () => ({
  ...(await vi.importActual<typeof import('./actionSpriteRenderer')>('./actionSpriteRenderer')),
  acquireActionSpriteRenderer: backend.acquire,
}));
const contextDescriptor = Object.getOwnPropertyDescriptor(
  HTMLCanvasElement.prototype,
  'getContext',
);

const cue: CombatVfxCue = {
  attack: true,
  technique: {
    name: 'Strike',
    type: 'fist',
    icon: '',
    effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
  },
};

beforeEach(() => {
  vi.useFakeTimers();
  art.ensure.mockClear();
  art.draw.mockReset();
  backend.acquire.mockReset();
});
afterEach(() => {
  cleanup();
  if (contextDescriptor)
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', contextDescriptor);
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function Scene({
  quality = 'off',
  source,
  delay = 0,
  emitterId,
}: {
  quality?: VfxQuality;
  source: () => DOMRect | undefined;
  delay?: number;
  emitterId?: string;
}) {
  const defaults = useContext(VfxContext);
  return (
    <VfxContext.Provider value={{ ...defaults, quality }}>
      <Consumer source={source} delay={delay} emitterId={emitterId} />
    </VfxContext.Provider>
  );
}

const renders = vi.fn();
function Consumer({
  source,
  delay,
  emitterId,
}: {
  source: () => DOMRect | undefined;
  delay: number;
  emitterId?: string;
}) {
  renders();
  useQueuedTechniqueVfx({
    keyBase: ['player'],
    source,
    target: new DOMRect(200, 0, 90, 90),
    delay,
    emitterId,
  });
  return null;
}

it('plays each new release once without React renders or bounds reads on expiry', () => {
  const manager = renderHook(useAnimationQueueManager).result.current;
  const stop = vi.fn();
  const playSfxSequence = vi.fn(() => stop);
  const source = vi.fn(() => new DOMRect(0, 0, 90, 90));
  const view = render(
    <AnimationQueueContext.Provider value={manager}>
      <SfxManagerContext.Provider value={{ playSfx: vi.fn(), playSfxSequence }}>
        <Scene source={source} />
      </SfxManagerContext.Provider>
    </AnimationQueueContext.Provider>,
  );
  renders.mockClear();
  expect(source).not.toHaveBeenCalled();
  act(() => manager.addAnimation('player_vfx', cue));
  act(() => vi.advanceTimersToNextFrame());
  act(() => vi.advanceTimersToNextFrame());
  expect(playSfxSequence).toHaveBeenCalledOnce();
  act(() => manager.addAnimation('player_vfx', cue));
  act(() => vi.advanceTimersToNextFrame());
  act(() => vi.advanceTimersToNextFrame());
  expect(playSfxSequence).toHaveBeenCalledTimes(2);
  expect(stop).not.toHaveBeenCalled();
  expect(renders).not.toHaveBeenCalled();
  expect(source).toHaveBeenCalledTimes(2);
  act(() => vi.advanceTimersByTime(10000));
  expect(stop).toHaveBeenCalledTimes(2);
  expect(source).toHaveBeenCalledTimes(2);
  view.unmount();
  expect(stop).toHaveBeenCalledTimes(2);
});

it('keeps a scatter volley at one attack level while retaining every swish and contact', () => {
  const options: PlaybackOptions = {
    cue: {
      ...cue,
      technique: { ...cue.technique, type: 'blossom', vfx: [razorVfx] },
      emitter: { kind: 'buff', name: 'Razor Blossom' },
    },
    source: new DOMRect(0, 0, 30, 30),
    target: new DOMRect(200, 0, 90, 90),
    seed: 'single',
    speedMult: 1,
    quality: 'off',
    accessibilityMode: false,
  };
  const playSfxSequence = vi.fn<NonNullable<SfxManagerContextProps['playSfxSequence']>>();
  const audio = { playSfx: vi.fn(), playSfxSequence };
  playTechniqueSound(options, audio);
  const single = playSfxSequence.mock.calls[0][0];
  for (const count of [4, 25]) {
    playSfxSequence.mockClear();
    for (let index = 0; index < count; index++)
      playTechniqueSound(
        { ...options, seed: `scatter-${index}`, audioGain: 1 / Math.sqrt(count) },
        audio,
      );
    expect(playSfxSequence).toHaveBeenCalledTimes(count);
    for (const reference of single) {
      const copies = playSfxSequence.mock.calls.flatMap(([sequence]) =>
        sequence.filter((part) => part.file === reference.file),
      );
      expect(copies).toHaveLength(count);
      expect(copies.reduce((sum, part) => sum + part.volume ** 2, 0)).toBeCloseTo(
        reference.volume ** 2,
      );
    }
  }
});

it('shows attack and support VFX while playing only attack audio for a combined cue', async () => {
  const manager = renderHook(useAnimationQueueManager).result.current;
  const playSfxSequence = vi.fn<NonNullable<SfxManagerContextProps['playSfxSequence']>>();
  backend.acquire.mockReturnValue({
    canvas: document.createElement('canvas'),
    renderer: {
      commands: new ActionSpriteCommands(),
      render: () => true,
      prepareSources: async () => {},
      dispose: () => {},
    },
  });
  const treatment: TechniqueVfx = {
    name: 'round-cue',
    audio: {
      name: 'round-cue',
      release: [],
      impact: [{ name: 'attack', file: 'round-attack.ogg', volume: 0.5 }],
      support: [{ name: 'support', file: 'round-support.ogg', volume: 0.5 }],
    },
    attack: [whiteMantleVfx],
    support: [{ ...whiteMantleVfx, name: 'Support', delivery: 'support', charge: 0, travel: 0 }],
  };
  const roundCue: CombatVfxCue = {
    ...cue,
    technique: {
      ...cue.technique,
      vfx: [treatment],
      effects: [
        { kind: 'damage', amount: { value: 1, stat: 'power' } },
        { kind: 'barrier', amount: { value: 1, stat: 'power' } },
      ],
    },
  };
  render(
    <AnimationQueueContext.Provider value={manager}>
      <SfxManagerContext.Provider value={{ playSfx: vi.fn(), playSfxSequence }}>
        <Scene source={() => new DOMRect(0, 0, 90, 90)} quality="high" />
      </SfxManagerContext.Provider>
    </AnimationQueueContext.Provider>,
  );
  act(() => manager.addAnimation('player_vfx', roundCue));
  act(() => vi.advanceTimersToNextFrame());
  await act(async () => {
    vi.advanceTimersToNextFrame();
    await Promise.resolve();
  });
  act(() => vi.advanceTimersToNextFrame());
  expect(new Set(art.draw.mock.calls.map((call) => call[1].support))).toEqual(
    new Set([false, true]),
  );
  expect(playSfxSequence).toHaveBeenCalledOnce();
  const files = playSfxSequence.mock.calls[0][0].map((entry) => entry.file);
  expect(files).toContain('round-attack.ogg');
  expect(files).not.toContain('round-support.ogg');
});

it('samples delayed bounds at release time and cancels pending playback on unmount', () => {
  const manager = renderHook(useAnimationQueueManager).result.current;
  const stop = vi.fn();
  const playSfxSequence = vi.fn(() => stop);
  let bounds: DOMRect | undefined;
  const source = vi.fn(() => bounds);
  const view = render(
    <AnimationQueueContext.Provider value={manager}>
      <SfxManagerContext.Provider value={{ playSfx: vi.fn(), playSfxSequence }}>
        <Scene source={source} delay={100} />
      </SfxManagerContext.Provider>
    </AnimationQueueContext.Provider>,
  );
  act(() => manager.addAnimation('player_vfx', cue));
  act(() => vi.advanceTimersByTime(99));
  expect(source).not.toHaveBeenCalled();
  bounds = new DOMRect(0, 0, 90, 90);
  act(() => vi.advanceTimersByTime(1));
  act(() => vi.advanceTimersToNextFrame());
  expect(source).toHaveBeenCalledOnce();
  expect(playSfxSequence).toHaveBeenCalledOnce();
  act(() => manager.addAnimation('player_vfx', cue));
  view.unmount();
  act(() => vi.advanceTimersByTime(10000));
  expect(playSfxSequence).toHaveBeenCalledOnce();
  expect(stop).toHaveBeenCalledOnce();
});

it('preserves scatter offsets when delayed releases share a busy display frame', async () => {
  const frames: FrameRequestCallback[] = [];
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  backend.acquire.mockReturnValue({
    canvas: document.createElement('canvas'),
    renderer: {
      commands: new ActionSpriteCommands(),
      render: () => true,
      prepareSources: async () => {},
      dispose: () => {},
    },
  });
  const manager = renderHook(useAnimationQueueManager).result.current;
  const playSfxSequence = vi.fn<NonNullable<SfxManagerContextProps['playSfxSequence']>>();
  render(
    <AnimationQueueContext.Provider value={manager}>
      <SfxManagerContext.Provider value={{ playSfx: vi.fn(), playSfxSequence }}>
        <Scene source={() => new DOMRect(0, 0, 30, 30)} quality="high" delay={20} emitterId="0" />
        <Scene source={() => new DOMRect(0, 0, 30, 30)} quality="high" delay={120} emitterId="1" />
      </SfxManagerContext.Provider>
    </AnimationQueueContext.Provider>,
  );
  act(() =>
    manager.addAnimation('player_vfx', {
      ...cue,
      technique: { ...cue.technique, type: 'blossom', vfx: [razorVfx] },
      emitter: { kind: 'buff', name: 'Razor Blossom' },
    }),
  );
  act(() => vi.advanceTimersByTime(160));
  await act(async () => {
    frames.shift()?.(performance.now());
    await Promise.resolve();
  });
  act(() => frames.shift()?.(performance.now()));
  expect(art.draw).toHaveBeenCalledTimes(2);
  const ages = art.draw.mock.calls.map((call) => call[3]);
  expect(ages[0] - ages[1]).toBeCloseTo(100 / 600);
  expect(playSfxSequence).toHaveBeenCalledTimes(2);
  expect(new Set(playSfxSequence.mock.calls.map((call) => call[1])).size).toBe(2);
  expect(new Set(art.draw.mock.calls.map((call) => call[2].id)).size).toBe(2);
  expect(
    new Set(art.draw.mock.calls.map((call) => JSON.stringify([call[2].tx, call[2].ty]))).size,
  ).toBe(2);
  for (const [sequence] of playSfxSequence.mock.calls) {
    expect(sequence.map((entry) => entry.file)).toContain(blossomAudio.impact[0].file);
    expect(sequence.map((entry) => entry.file)).toContain(blossomAudio.contact?.file);
  }
  for (const [index, [sequence]] of playSfxSequence.mock.calls.entries()) {
    const hit = sequence.find((entry) => entry.file === blossomAudio.contact?.file);
    if (!hit || !blossomAudio.contact) throw new Error('Missing Blossom contact');
    const [, selection, , age] = art.draw.mock.calls[index];
    const contact = (selection.choreography.charge + selection.choreography.travel - age) * 0.6;
    const audible =
      (hit.options?.delay ?? 0) +
      ((blossomAudio.contact.onset ?? 0) - (hit.options?.offset ?? 0)) /
        (hit.options?.playbackRate ?? 1);
    expect(audible).toBeCloseTo(contact);
  }
});

it('shares preparation across visual copies and never releases a late-loading cast after unmount', async () => {
  let finish: (() => void) | undefined;
  art.ensure.mockImplementationOnce(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const manager = renderHook(useAnimationQueueManager).result.current;
  const source = () => new DOMRect(0, 0, 90, 90);
  const view = render(
    <AnimationQueueContext.Provider value={manager}>
      <Scene source={source} quality="high" />
      <Scene source={source} quality="high" />
    </AnimationQueueContext.Provider>,
  );
  act(() => manager.addAnimation('player_vfx', { ...cue }));
  act(() => vi.advanceTimersToNextFrame());
  act(() => vi.advanceTimersToNextFrame());
  expect(art.ensure).toHaveBeenCalledOnce();
  view.unmount();
  await act(async () => {
    finish?.();
    await Promise.resolve();
  });
  expect(document.querySelector('[data-combat-vfx]')).toBeNull();
});

it('keeps GPU sprites before and after a native shadow in their original painter order', async () => {
  const manager = renderHook(useAnimationQueueManager).result.current;
  const gpuCanvas = document.createElement('canvas');
  const image = document.createElement('img');
  image.width = image.height = 32;
  const order: string[] = [];
  const context = {
    globalAlpha: 1,
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    scale: () => {},
    setTransform: () => {},
    clearRect: () => {},
    drawImage: (source: CanvasImageSource) => {
      order.push(source === gpuCanvas ? 'gpu' : 'shadow');
    },
  };
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => context,
  });
  const renderSprites = vi.fn(() => true);
  backend.acquire.mockReturnValue({
    canvas: gpuCanvas,
    renderer: {
      commands: new ActionSpriteCommands(),
      render: renderSprites,
      prepareSources: async () => {},
      dispose: () => {},
    },
  });
  art.draw.mockImplementation((ctx) => ctx.drawImage(image, 0, 0, 10, 10));
  render(
    <AnimationQueueContext.Provider value={manager}>
      <Scene source={() => new DOMRect(0, 0, 90, 90)} quality="high" />
    </AnimationQueueContext.Provider>,
  );
  const release = (action: VfxAction): CombatVfxCue => ({
    ...cue,
    technique: {
      ...cue.technique,
      name: action.name,
      vfx: [{ name: action.name, attack: [action], support: [] }],
    },
  });
  act(() => {
    manager.addAnimation('player_vfx', release(whiteMantleVfx));
    manager.addAnimation('player_vfx', release(meridianLightningVfx));
    manager.addAnimation('player_vfx', release(whiteMantleVfx));
  });
  act(() => vi.advanceTimersToNextFrame());
  await act(async () => {
    vi.advanceTimersToNextFrame();
    await Promise.resolve();
  });
  act(() => vi.advanceTimersToNextFrame());
  expect(renderSprites).toHaveBeenCalledTimes(2);
  expect(order).toEqual(['gpu', 'shadow', 'gpu']);
});
