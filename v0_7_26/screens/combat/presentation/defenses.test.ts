// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ArenaActor } from './scene';
import type { ArenaEvent, ArenaFrame } from './playback';
import { choreographySheet, drawChoreographyMaterial } from '../vfx/choreographyArt';

vi.mock('../vfx/choreographyArt', () => ({
  choreographySheet: vi.fn(),
  drawChoreographyMaterial: vi.fn(),
  ensureVfxSprite: vi.fn(async () => {}),
}));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});
afterEach(() => vi.restoreAllMocks());

async function fixture() {
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const ctx = new Context();
  const Gradient = vi.fn<new () => CanvasGradient>();
  const gradient = new Gradient();
  gradient.addColorStop = vi.fn();
  ctx.createImageData = vi.fn((size: number | ImageData, requestedHeight?: number) => {
    const width = typeof size === 'number' ? size : size.width;
    const height = typeof size === 'number' ? (requestedHeight ?? 1) : size.height;
    const Data = vi.fn<new () => ImageData>();
    const result = new Data();
    Object.defineProperty(result, 'data', {
      value: new Uint8ClampedArray(width * height * 4).fill(255),
    });
    return result;
  });
  ctx.getImageData = vi.fn((x: number, y: number, width: number, height: number) =>
    ctx.createImageData(width, height),
  );
  ctx.createLinearGradient = vi.fn(() => gradient);
  ctx.drawImage = vi.fn();
  ctx.fillRect = vi.fn();
  ctx.clearRect = vi.fn();
  ctx.putImageData = vi.fn();
  ctx.save = vi.fn();
  ctx.restore = vi.fn();
  ctx.translate = vi.fn();
  ctx.rotate = vi.fn();
  ctx.globalAlpha = 1;
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  const image = new Image();
  image.width = image.height = 64;
  const portrait = { image: 'portrait.png', scale: 1 };
  const actor: ArenaActor = {
    id: 'player',
    name: '',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    maxHp: 100,
    barrier: 100,
    maxBarrier: 100,
    scale: 1,
    techniques: [],
    buffs: [],
    portraits: {
      idle: portrait,
      hit: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
    },
  };
  const frame: ArenaFrame = {
    scene: { actors: [actor], player: actor.id, round: 1 },
    clock: 0,
    rate: 1,
    pending: 0,
    compressed: 0,
    started: [],
    impacts: [],
    completed: [],
    layers: [],
  };
  const event: ArenaEvent = {
    id: 1,
    revision: 1,
    scene: frame.scene,
    source: actor.id,
    target: 'enemy',
    pose: 'hit',
    attack: true,
    dodged: false,
    selections: [],
    duration: 1,
    contact: 0.1,
    deaths: [],
    important: true,
    priority: 0,
    commit: true,
  };
  const anchor = {
    point: { x: 100, y: 100 },
    width: 140,
    height: 140,
    portrait: { image, bounds: { x: 0, y: 0, width: 64, height: 64 } },
  };
  vi.mocked(choreographySheet).mockReturnValue({
    image,
    frames: 6,
    columns: 6,
    frameWidth: 64,
    frameHeight: 64,
    content: { x: 0, y: 0, width: 64, height: 64 },
    pivot: { x: 32, y: 32 },
  });
  const { ArenaDefenses } = await import('./defenses');
  return { ctx, getContext, actor, frame, event, anchor, ArenaDefenses };
}

it('builds no shield pixels at entry and shares the immutable shell between encounters', async () => {
  const f = await fixture();
  const first = new f.ArenaDefenses();
  expect(f.ctx.createImageData).not.toHaveBeenCalled();
  first.barrier(f.ctx, f.actor, f.anchor.point, 140, 140);
  expect(f.ctx.createImageData).toHaveBeenCalledOnce();
  first.dispose();
  const second = new f.ArenaDefenses();
  second.barrier(f.ctx, f.actor, f.anchor.point, 140, 140);
  expect(f.ctx.createImageData).toHaveBeenCalledOnce();
  second.dispose();
});

it('renders and caches every barrier-break fragment without reading GPU pixels', async () => {
  const f = await fixture();
  const defenses = new f.ArenaDefenses();
  f.event.brokenDefenses = [{ actor: f.actor, kind: 'barrier' }];
  f.frame.impacts = [f.event];
  defenses.update(f.frame, 0, () => f.anchor);
  for (let i = 0; i < 30; i++) defenses.drawBreaks(f.ctx);
  expect(f.ctx.getImageData).not.toHaveBeenCalled();
  expect(drawChoreographyMaterial).toHaveBeenCalledTimes(6);
  defenses.dispose();
});

it('keeps temporary-health edge sampling on a canvas intended for CPU reads', async () => {
  const f = await fixture();
  const defenses = new f.ArenaDefenses();
  f.event.brokenDefenses = [{ actor: f.actor, kind: 'temphp' }];
  f.frame.impacts = [f.event];
  defenses.update(f.frame, 0, () => f.anchor);
  expect(f.getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true });
  expect(f.ctx.getImageData).toHaveBeenCalledOnce();
  defenses.drawBreaks(f.ctx);
  expect(f.ctx.getImageData).toHaveBeenCalledOnce();
  defenses.dispose();
});

it('bakes tier colours once instead of filtering every moving shield fragment', async () => {
  const f = await fixture();
  const defenses = new f.ArenaDefenses();
  f.actor.barrier = 450;
  f.event.brokenDefenses = [{ actor: f.actor, kind: 'barrier' }];
  f.frame.impacts = [f.event];
  defenses.update(f.frame, 0, () => f.anchor);
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const main = new Context();
  main.save = vi.fn();
  main.restore = vi.fn();
  main.translate = vi.fn();
  main.rotate = vi.fn();
  main.drawImage = vi.fn();
  main.globalAlpha = 1;
  const filter = vi.fn();
  Object.defineProperty(main, 'filter', { get: () => 'none', set: filter });
  defenses.drawBreaks(main);
  const preparations = vi.mocked(f.ctx.drawImage).mock.calls.length;
  expect(preparations).toBeGreaterThan(6);
  for (let i = 0; i < 30; i++) defenses.drawBreaks(main);
  expect(filter).not.toHaveBeenCalled();
  expect(f.ctx.drawImage).toHaveBeenCalledTimes(preparations);
  expect(drawChoreographyMaterial).toHaveBeenCalledTimes(6);
  defenses.dispose();
});

it('draws active barriers and temporary health without redundant live filter writes', async () => {
  const f = await fixture();
  const defenses = new f.ArenaDefenses();
  f.actor.temphp = 50;
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const main = new Context();
  main.save = vi.fn();
  main.restore = vi.fn();
  main.drawImage = vi.fn();
  main.globalAlpha = 1;
  const filter = vi.fn();
  Object.defineProperty(main, 'filter', { get: () => 'none', set: filter });
  for (let i = 0; i < 10; i++) {
    defenses.barrier(main, f.actor, f.anchor.point, 140, 140);
    defenses.shimmer(main, f.actor, f.anchor.portrait, 140, 140, 0, 0);
  }
  expect(main.drawImage).toHaveBeenCalledTimes(30);
  expect(filter).not.toHaveBeenCalled();
  defenses.dispose();
});
