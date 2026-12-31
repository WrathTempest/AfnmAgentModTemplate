// @vitest-environment jsdom
import { celestialForge } from '../../../data/techniques/dual/5/mysticalRegion/celestialForge';
import { drawVfxAction } from '../vfx/vfxRenderer';
import { drawChoreographyMaterial } from '../vfx/choreographyArt';
import { selectTechniqueVfx } from '../vfx/techniqueVfx';
import { fragmentCannonVfx } from '../../../data/vfx/signatures/fragmentCannon';
import { forgeShardCannon } from '../../../data/techniques/weapon/4/forgeShardCannon';
import { splinterBoreBuff } from '../../../data/techniques/weapon/manual/6/splinterBore';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ArenaEvent, ArenaFrame } from './playback';
import { drawBattleActions, type BattleActionDraw } from '../../../battle/actionRenderer';
import { CombatArenaRenderer } from './renderer';
import * as avatarRenderer from '../../../components/game/WebGLRenderer';
import { ArenaFilteredArtwork } from './filteredArtwork';
import { GHOSTLY_EFFECTS } from '../ghostlyEffect';
import * as shieldPlacement from './shieldPlacement';
import type { ArenaActor } from './scene';
import type { GroundShadow } from './shadows';
import * as vfxImages from '../vfx/vfxImages';
import * as dropletArt from '../dropletArt';
import { BattleLighting } from '../../../battle/lighting';
import { battleArenas } from '../../../battle/arenas';
import { whiteHeavenRayVfx } from '../../../data/vfx/actions/white-heaven-ray';
import { celestialVfx } from '../../../data/vfx/techniques/celestial';
import { createActionChoreography } from '../vfx/choreographyMotion';
import * as dancingWeaponMotion from './dancingWeaponMotion';
import { celestialRodVfx } from '../../../data/vfx/signatures/celestial-rod';
import { celestialRod } from '../../../data/techniques/celestial/manual/2/celestialRod';
import { buffVfxEmitter, buffVisualTechnique } from '../../../combat/presentationVfx';
import { sunlight, moonlight } from '../../../data/techniques/celestial/celestial';
import { celestialBodyTargets } from './celestialBody';
import { myriadBlade } from '../../../data/techniques/weapon/manual/5/forgeMyriadBlade';
import { getBuffCombatImage } from '../../../util/buffCombatImage';

const defense = vi.hoisted(() => ({ active: true, draw: vi.fn() }));
const shadowDraw = vi.hoisted(() =>
  vi.fn<(ctx: CanvasRenderingContext2D, sprite: GroundShadow) => void>(),
);
vi.mock('./defenses', () => ({
  ArenaDefenses: class {
    get active() {
      return defense.active;
    }
    update() {}
    drawBreaks = defense.draw;
    dispose() {}
    shimmer() {}
    barrier() {}
  },
}));
vi.mock('../../../battle/actionRenderer', () => ({ drawBattleActions: vi.fn() }));
vi.mock('./shadows', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./shadows')>()),
  ArenaGroundShadows: class {
    draw = shadowDraw;
    dispose() {}
  },
}));
vi.mock('../vfx/vfxImages', () => ({
  loadVfxImage: () => new Promise<HTMLImageElement>(() => {}),
}));
vi.mock('../vfx/choreographyArt', () => ({
  drawChoreographyMaterial: vi.fn(),
  ensureVfxSprite: vi.fn(async () => {}),
  ensureChoreographyArt: vi.fn(async () => {}),
  choreographySheet: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  defense.active = true;
});
afterEach(() => vi.restoreAllMocks());

function fixture() {
  const contexts = new Map<HTMLCanvasElement, CanvasRenderingContext2D>();
  function surface() {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const Context = vi.fn<new () => CanvasRenderingContext2D>();
    const ctx = new Context();
    ctx.setTransform = vi.fn();
    ctx.clearRect = vi.fn();
    ctx.save = vi.fn();
    ctx.restore = vi.fn();
    ctx.beginPath = vi.fn();
    ctx.ellipse = vi.fn();
    ctx.fill = vi.fn();
    ctx.drawImage = vi.fn();
    ctx.translate = vi.fn();
    ctx.rotate = vi.fn();
    ctx.scale = vi.fn();
    contexts.set(canvas, ctx);
    return { canvas, ctx };
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
  ) {
    return contexts.get(this) ?? null;
  });
  const arena = surface(),
    foreground = surface(),
    action = surface();
  const renderer = new CombatArenaRenderer();
  const frame: ArenaFrame = {
    scene: { actors: [], round: 1 },
    layers: [],
    started: [],
    impacts: [],
    completed: [],
    clock: 1,
    rate: 1,
    pending: 1,
    compressed: 0,
  };
  const options = {
    quality: 'high',
    accessible: false,
    zoom: 1,
    vfxScale: 1,
    hideAdditional: false,
  } as const;
  return { arena, foreground, action, renderer, frame, options };
}

it('reports an unavailable arena canvas so the fight can switch to the classic view', () => {
  const { renderer, frame, options } = fixture();
  expect(() => renderer.draw(document.createElement('canvas'), frame, 0, options)).toThrow(
    'Combat canvas context unavailable',
  );
});

it('animates celestial size during attacks and fades a replaced or removed body', async () => {
  const f = fixture();
  const Matrix = vi.fn<new () => DOMMatrix>();
  f.arena.ctx.getTransform = vi.fn(() => new Matrix());
  defense.active = false;
  const sun = document.createElement('img');
  const moon = document.createElement('img');
  sun.width = sun.height = moon.width = moon.height = 64;
  vi.spyOn(vfxImages, 'loadVfxImage').mockImplementation((url) =>
    url === 'sun.png'
      ? Promise.resolve(sun)
      : url === 'moon.png'
        ? Promise.resolve(moon)
        : new Promise<HTMLImageElement>(() => {}),
  );
  vi.spyOn(BattleLighting.prototype, 'surface').mockImplementation(() => {});
  const paint = vi.spyOn(ArenaFilteredArtwork.prototype, 'draw').mockImplementation(() => {});
  const portrait = { image: 'fighter.png', scale: 1 };
  const player: ArenaActor = {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
    buffs: [
      {
        ...sunlight,
        stacks: 1,
        combatImage: { position: 'floating', image: 'sun.png', stacksScale: 0.03 },
      },
    ],
  };
  const draw = (buffs: ArenaActor['buffs'], delta: number) => {
    // Queued attacks can hold the presented scene at its old one-stack snapshot.
    f.frame.scene = { actors: [player], player: 'player', round: 1 };
    f.frame.celestialBodies = celestialBodyTargets({
      ...f.frame.scene,
      actors: [{ ...player, buffs }],
    });
    f.frame.layers = f.frame.layers.map((layer) => ({
      ...layer,
      event: { ...layer.event, id: layer.event.id + 1 },
    }));
    paint.mockClear();
    f.renderer.draw(f.arena.canvas, f.frame, delta, { ...f.options, quality: 'low' });
    return paint.mock.calls.map((call) => call[1]);
  };
  draw(player.buffs, 0);
  await Promise.resolve();
  draw(player.buffs, 0);
  expect(draw(player.buffs, 0.5)).toContain(sun);
  const sunWidth = () => paint.mock.calls.find((call) => call[1] === sun)?.[5] ?? 0;
  const initialWidth = sunWidth();
  const fullSun = player.buffs.map((buff) => ({ ...buff, stacks: 100 }));
  // A running release retains its original one-stack emitter snapshot.
  const release: ArenaEvent = {
    id: 1,
    revision: 1,
    scene: f.frame.scene,
    source: 'player',
    target: 'player',
    pose: 'idle',
    attack: true,
    dodged: false,
    duration: 2,
    contact: 1,
    deaths: [],
    important: false,
    priority: 1,
    commit: false,
    emitterBuff: player.buffs[0],
    originBuffs: player.buffs,
    selections: [
      {
        definition: celestialVfx,
        action: whiteHeavenRayVfx,
        choreography: createActionChoreography(whiteHeavenRayVfx, 0.5, 1),
        strength: 0.5,
        share: 1,
        support: false,
      },
    ],
  };
  f.frame.layers = [{ event: release, elapsed: 0.1, impacted: false, rate: 1 }];
  draw(fullSun, 1 / 60);
  expect(sunWidth()).toBeCloseTo(initialWidth);
  draw(fullSun, 1 / 60);
  expect(sunWidth()).toBeGreaterThan(initialWidth);
  expect(sunWidth()).toBeLessThan(260 * 4);
  for (let step = 0; step < 30; step++) draw(fullSun, 1 / 60);
  expect(sunWidth()).toBeCloseTo(260 * 4);
  draw(player.buffs, 1 / 60);
  expect(sunWidth()).toBeCloseTo(260 * 4);
  draw(player.buffs, 1 / 60);
  expect(sunWidth()).toBeLessThan(260 * 4);
  expect(sunWidth()).toBeGreaterThan(initialWidth);
  for (let step = 0; step < 30; step++) draw(player.buffs, 1 / 60);
  const nextStack = player.buffs.map((buff) => ({ ...buff, stacks: 2 }));
  draw(nextStack, 1 / 60);
  expect(sunWidth()).toBeCloseTo(initialWidth);
  draw(nextStack, 1 / 60);
  expect(sunWidth()).toBeGreaterThan(initialWidth);
  expect(sunWidth()).toBeLessThan(260 * 1.06);
  f.frame.layers = [];
  const next: ArenaActor['buffs'] = [
    {
      ...moonlight,
      stacks: 1,
      combatImage: { position: 'floating', image: 'moon.png' },
    },
  ];
  draw(next, 0);
  await Promise.resolve();
  draw(next, 0);
  expect(draw([], 0.25)).toEqual([sun, moon]);
  expect(draw([], 0.25)).toEqual([moon]);
  expect(draw([], 0.25)).toEqual([]);
  expect(draw([], 0.25)).toEqual([]);
  f.renderer.dispose();
});

it('slowly follows the owner with hovering rods and launches only the firing instance', async () => {
  const f = fixture();
  const Matrix = vi.fn<new () => DOMMatrix>();
  f.arena.ctx.getTransform = vi.fn(() => new Matrix());
  const art = document.createElement('img');
  art.width = art.height = 512;
  const moon = document.createElement('img');
  moon.width = moon.height = 512;
  vi.spyOn(vfxImages, 'loadVfxImage').mockImplementation((url) => {
    if (url === 'rod.png') return Promise.resolve(art);
    if (url === 'moon.png') return Promise.resolve(moon);
    return new Promise<HTMLImageElement>(() => {});
  });
  const portrait = { image: 'fighter.png', scale: 1 };
  const player: ArenaActor = {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
    buffs: ['first', 'second'].map((uniqueId) => ({
      name: 'Celestial Rod',
      uniqueId,
      allowMultipleInstances: true,
      icon: '',
      stacks: 1,
      canStack: true,
      stats: undefined,
      combatImage: { position: 'floating', image: 'rod.png', flight: 'hover' },
    })),
  };
  const enemy: ArenaActor = { ...player, id: 'enemy', side: 'enemy', buffs: [] };
  f.frame.scene = { actors: [player, enemy], player: 'player', enemy: 'enemy', round: 1 };
  const options = { ...f.options, quality: 'low' as const };
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  await Promise.resolve();
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  const before = shadowDraw.mock.calls.map((call) => ({ ...call[1] }));
  expect(before).toHaveLength(2);
  expect(before[1].x - before[0].x).toBeGreaterThan(42);
  expect(Math.abs(before[1].y - before[0].y)).toBeGreaterThan(20);
  expect(before[0].y).toBeLessThan(175);
  expect(before[0].angle).toBeLessThan(0);
  expect(before[0].angle).toBeGreaterThan(-Math.PI / 2);
  const owner = f.renderer.motion.bodies.get('player');
  if (!owner) throw new Error('Missing owner');
  owner.position.x += 340;
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, { ...f.frame, clock: 2 }, 0.05, options);
  const after = shadowDraw.mock.calls.map((call) => call[1]);
  expect(after).toHaveLength(2);
  for (const [index, sprite] of after.entries()) {
    expect(sprite.x - before[index].x).toBeGreaterThan(0);
    expect(sprite.x - before[index].x).toBeLessThanOrEqual(1.11);
    expect(sprite.y).toBeCloseTo(before[index].y);
  }
  const action = celestialRodVfx.attack[0];
  const event: ArenaEvent = {
    id: 1,
    revision: 1,
    scene: f.frame.scene,
    source: 'player',
    target: 'enemy',
    pose: 'idle',
    attack: true,
    dodged: false,
    duration: 0.8,
    contact: 0.3,
    deaths: [],
    important: false,
    priority: 0,
    commit: false,
    emitterBuff: player.buffs[0],
    originBuffs: player.buffs,
    cue: {
      technique: celestialRod,
      attack: true,
      emitter: buffVfxEmitter(player.buffs[0], { entityType: 'Player' }),
    },
    selections: [
      {
        definition: celestialRodVfx,
        action,
        choreography: createActionChoreography(action, 0.5, 1),
        strength: 0.5,
        share: 1,
        support: false,
      },
    ],
  };
  const draw = vi.fn<BattleActionDraw>();
  let releaseScale: number | undefined;
  vi.mocked(drawBattleActions).mockImplementation((ctx, _frame, paint) =>
    paint((...args) => {
      releaseScale = vi.mocked(ctx.scale).mock.lastCall?.[0];
      draw(...args);
    }),
  );
  f.frame.started = [event];
  f.frame.layers = [{ event, elapsed: 0, impacted: false, rate: 1 }];
  f.frame.clock = 3;
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  const origin = draw.mock.lastCall?.[1];
  expect(origin).toBeDefined();
  expect(origin?.y).toBe(0);
  expect(draw).toHaveBeenCalledTimes(1);
  if (!origin) throw new Error('Missing missile release');
  if (origin.ownedProjectileSize === undefined || releaseScale === undefined) {
    throw new Error('Missing owned projectile size or render scale');
  }
  expect(origin.ownedProjectileSize * releaseScale).toBeCloseTo(before[0].height);
  expect(shadowDraw.mock.calls[0][1].angle).toBeCloseTo(
    Math.atan2(origin.ty - origin.y, origin.tx - origin.x) - Math.PI / 2,
  );
  f.frame.started = [];
  f.frame.layers = [{ event, elapsed: 0.1, impacted: false, rate: 1 }];
  f.frame.clock = 4;
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  expect(shadowDraw).toHaveBeenCalledTimes(1);
  f.frame.layers = [];
  f.frame.celestialBodies = new Map([['player', { image: 'moon.png', size: 260 }]]);
  const paint = vi.spyOn(ArenaFilteredArtwork.prototype, 'draw').mockImplementation(() => {});
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  await Promise.resolve();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  paint.mockClear();
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0.5, options);
  const [disc, left, right] = shadowDraw.mock.calls.map((call) => call[1]);
  expect(left.x).toBeLessThan(disc.x);
  expect(right.x).toBeGreaterThan(disc.x);
  for (const rod of [left, right])
    expect(Math.hypot(rod.x - disc.x, rod.y - disc.y)).toBeLessThan(disc.height / 2);
  expect(paint.mock.calls.map((call) => call[1] === art)).toEqual([false, true, true]);
  expect(paint.mock.calls[0][1]).toBe(moon);
  f.frame.scene = {
    ...f.frame.scene,
    actors: [
      { ...player, buffs: [{ ...player.buffs[0], combatImage: undefined }, player.buffs[1]] },
      enemy,
    ],
  };
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  expect(shadowDraw.mock.calls.map((call) => call[1])).toHaveLength(2);
  expect(shadowDraw.mock.calls[1][1]).toMatchObject({ x: right.x, y: right.y });
  f.renderer.dispose();
});

it('flies the aimed blade and its shadow to the target while its formation stays overhead', async () => {
  const draw = vi.fn<BattleActionDraw>();
  vi.mocked(drawBattleActions).mockImplementation((_ctx, _frame, paint) => paint(draw));
  const f = fixture();
  const pose = vi.spyOn(dancingWeaponMotion, 'dancingWeaponPose');
  const Matrix = vi.fn<new () => DOMMatrix>();
  f.arena.ctx.getTransform = vi.fn(() => new Matrix());
  const source = { ...myriadBlade, uniqueId: 'blade', internalState: { myriadEdge: 50 } };
  const image = getBuffCombatImage(source);
  if (image?.position !== 'arc' || !image.formationImage || !image.weaponImage)
    throw new Error('Missing split blade artwork');
  const bladeArt = document.createElement('img');
  bladeArt.width = bladeArt.height = 64;
  const formationArt = document.createElement('img');
  formationArt.width = formationArt.height = 64;
  vi.spyOn(vfxImages, 'loadVfxImage').mockImplementation((url) =>
    url === image.weaponImage
      ? Promise.resolve(bladeArt)
      : url === image.formationImage
        ? Promise.resolve(formationArt)
        : new Promise<HTMLImageElement>(() => {}),
  );
  const portrait = { image: 'fighter.png', scale: 1 };
  const player: ArenaActor = {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
    buffs: [{ ...source, combatImage: image }],
  };
  const enemy: ArenaActor = { ...player, id: 'enemy', side: 'enemy', buffs: [] };
  f.frame.scene = { actors: [player, enemy], player: 'player', enemy: 'enemy', round: 1 };
  const event: ArenaEvent = {
    id: 1,
    revision: 1,
    scene: f.frame.scene,
    source: 'player',
    target: 'enemy',
    pose: 'idle',
    attack: true,
    dodged: false,
    duration: 0.8,
    contact: 0.4,
    deaths: [],
    important: false,
    priority: 1,
    commit: false,
    emitterBuff: player.buffs[0],
    originBuffs: player.buffs,
    selections: [
      {
        definition: celestialVfx,
        action: whiteHeavenRayVfx,
        choreography: createActionChoreography(whiteHeavenRayVfx, 0.5, 1),
        strength: 0.5,
        share: 1,
        support: false,
      },
    ],
  };
  const options = { ...f.options, quality: 'low' as const };
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  await Promise.resolve();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  const owner = f.renderer.motion.bodies.get(player.id);
  const victim = f.renderer.motion.bodies.get(enemy.id);
  if (!owner || !victim) throw new Error('Missing fighters');
  const findShadow = (art: HTMLImageElement) =>
    shadowDraw.mock.calls.find(([, shadow]) => shadow.image === art)?.[1];
  const hoverShadow = findShadow(bladeArt);
  expect(hoverShadow).toMatchObject({ x: owner.position.x, groundY: owner.position.y });
  expect(hoverShadow?.angle).toBeGreaterThan(Math.PI / 2);
  expect(findShadow(formationArt)?.groundY).toBe(owner.position.y);

  f.frame.started = [event];
  f.frame.layers = [{ event, elapsed: 0, impacted: false, rate: 1 }];
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  f.frame.started = [];
  f.frame.layers = [{ event, elapsed: 0.4, impacted: true, rate: 1 }];
  f.frame.clock = 2;
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  expect(findShadow(bladeArt)?.groundY).toBe(victim.position.y);
  expect(findShadow(formationArt)?.groundY).toBe(owner.position.y);
  expect(pose).toHaveBeenCalled();
  const call = pose.mock.lastCall;
  if (!call) throw new Error('Missing weapon swipe');
  expect(call.slice(2, 5)).toEqual([0.4, 0.4, 0.8]);
  expect(draw).toHaveBeenCalled();
  const impact = draw.mock.lastCall;
  if (!impact) throw new Error('Missing contact artwork');
  expect(impact[1].impactOnly).toBe(true);
  expect(impact[2]).toBeCloseTo(impact[0].choreography.charge + impact[0].choreography.travel);
  f.renderer.dispose();
});

function playerActor(buffs: ArenaActor['buffs']): ArenaActor {
  const portrait = { image: 'fighter.png', scale: 1 };
  return {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    buffs,
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
  };
}

it.each(['damage', 'barrier'] as const)(
  'draws the Hexahedron %s beam from its hover position',
  (kind) => {
    const grant = celestialForge.effects.find(
      (effect) => effect.kind === 'buffSelf' && effect.buff.name === 'Dancing Celestial Hexahedron',
    );
    if (grant?.kind !== 'buffSelf') throw new Error('Missing Hexahedron');
    const buff = grant.buff;
    const effect = buff.beforeTechniqueEffects?.find((entry) => entry.kind === kind);
    if (!effect) throw new Error('Missing Hexahedron effect');
    const player = playerActor([buff]);
    const enemy: ArenaActor = { ...player, id: 'enemy', side: 'enemy', buffs: [] };
    const f = fixture();
    const Matrix = vi.fn<new () => DOMMatrix>();
    f.arena.ctx.getTransform = vi.fn(() => new Matrix());
    f.frame.scene = { actors: [player, enemy], player: player.id, enemy: enemy.id, round: 1 };
    const attack = kind === 'damage';
    const cue = {
      attack,
      technique: buffVisualTechnique(buff, [effect], { stance: { name: '', techniques: [] } }),
      emitter: buffVfxEmitter(buff, { entityType: 'Player' }),
    };
    const selections = selectTechniqueVfx(cue);
    const event: ArenaEvent = {
      id: 1,
      revision: 1,
      scene: f.frame.scene,
      source: player.id,
      target: attack ? enemy.id : player.id,
      pose: 'idle',
      attack,
      dodged: false,
      duration: 0.8,
      contact: 0.16,
      deaths: [],
      important: false,
      priority: 1,
      commit: false,
      emitterBuff: buff,
      originBuffs: player.buffs,
      cue,
      selections,
    };
    vi.mocked(drawBattleActions).mockImplementation((ctx, _frame, paint) =>
      paint((...args) => drawVfxAction(ctx, ...args)),
    );
    f.frame.layers = [{ event, elapsed: 0.18, impacted: true, rate: 1 }];
    f.renderer.draw(f.arena.canvas, f.frame, 0, { ...f.options, quality: 'low' });
    const beam = vi
      .mocked(drawChoreographyMaterial)
      .mock.calls.find((call) => call[1] === selections[0].action.material);
    if (!beam) throw new Error('Missing beam artwork');
    // From behind the player, both the damage and barrier beams travel to the right.
    expect(beam[3]).toBeGreaterThan(0);
    expect(beam[5]).toBeGreaterThan(1);
    f.renderer.dispose();
  },
);

it('lights duel releases on High and composites the separate floor before additive lighting', async () => {
  const f = fixture();
  defense.active = false;
  const begin = vi.spyOn(BattleLighting.prototype, 'begin').mockImplementation(() => {});
  vi.spyOn(BattleLighting.prototype, 'draw').mockImplementation(() => {});
  const Matrix = vi.fn<new () => DOMMatrix>();
  const matrix = new Matrix();
  matrix.a = matrix.d = 1;
  matrix.b = matrix.c = matrix.e = matrix.f = 0;
  matrix.inverse = vi.fn(() => matrix);
  matrix.multiply = vi.fn(() => matrix);
  const Point = vi.fn<new () => DOMPoint>();
  matrix.transformPoint = vi.fn((point) => {
    const result = new Point();
    result.x = point?.x ?? 0;
    result.y = point?.y ?? 0;
    return result;
  });
  f.arena.ctx.getTransform = vi.fn(() => matrix);
  const floor = document.createElement('img');
  floor.width = 1800;
  floor.height = 1000;
  vi.spyOn(vfxImages, 'loadVfxImage').mockImplementation((url) =>
    url === battleArenas.courtyard.image ? Promise.resolve(floor) : new Promise(() => {}),
  );
  const player = playerActor([]);
  f.frame.scene = {
    actors: [player, { ...player, id: 'enemy', side: 'enemy' }],
    player: 'player',
    enemy: 'enemy',
    round: 1,
  };
  const event: ArenaEvent = {
    id: 1,
    revision: 1,
    scene: f.frame.scene,
    source: 'player',
    target: 'enemy',
    pose: 'offensive',
    attack: true,
    dodged: false,
    duration: 1,
    contact: 0.168,
    deaths: [],
    important: true,
    priority: 1,
    commit: false,
    selections: [
      {
        definition: celestialVfx,
        action: whiteHeavenRayVfx,
        choreography: createActionChoreography(whiteHeavenRayVfx, 0.5, 1),
        strength: 0.5,
        share: 1,
        support: false,
      },
    ],
  };
  f.frame.layers = [{ event, elapsed: 0.2, impacted: true, rate: 1 }];
  const draw = (quality: 'high' | 'medium') =>
    f.renderer.draw(
      f.arena.canvas,
      f.frame,
      0.016,
      { ...f.options, quality },
      f.foreground.canvas,
      f.action.canvas,
    );
  draw('high');
  await Promise.resolve();
  draw('high');
  expect(begin.mock.lastCall?.[1].length).toBeGreaterThan(0);
  expect(f.foreground.canvas.style.visibility).toBe('hidden');
  expect(f.arena.ctx.drawImage).toHaveBeenCalledWith(f.foreground.canvas, 0, 0);
  draw('medium');
  expect(begin.mock.lastCall?.[1]).toEqual([]);
  expect(f.foreground.canvas.style.visibility).toBe('visible');
  f.renderer.dispose();
});

it('keeps attacks on their direct GPU surface while shield fragments paint above them', () => {
  const f = fixture();
  f.renderer.draw(
    f.arena.canvas,
    f.frame,
    0.016,
    f.options,
    undefined,
    f.action.canvas,
    f.foreground.canvas,
  );
  expect(vi.mocked(drawBattleActions).mock.calls[0]?.[3]).toBe(f.action.canvas);
  expect(defense.draw).toHaveBeenCalledWith(f.foreground.ctx);
  expect(f.foreground.canvas.style.visibility).toBe('visible');
  expect(f.foreground.ctx.setTransform).toHaveBeenLastCalledWith(
    ...vi.mocked(f.arena.ctx.setTransform).mock.calls.at(-1)!,
  );
  defense.active = false;
  f.renderer.draw(
    f.arena.canvas,
    f.frame,
    0.016,
    f.options,
    undefined,
    f.action.canvas,
    f.foreground.canvas,
  );
  expect(f.foreground.canvas.style.visibility).toBe('hidden');
  expect(f.foreground.ctx.clearRect).toHaveBeenCalledTimes(2);
  f.renderer.draw(
    f.arena.canvas,
    f.frame,
    0.016,
    f.options,
    undefined,
    f.action.canvas,
    f.foreground.canvas,
  );
  expect(f.foreground.ctx.clearRect).toHaveBeenCalledTimes(2);
  f.renderer.dispose();
});

it('clears the fragment layer when VFX are switched off during a break', () => {
  const f = fixture();
  f.renderer.draw(
    f.arena.canvas,
    f.frame,
    0.016,
    f.options,
    undefined,
    f.action.canvas,
    f.foreground.canvas,
  );
  f.renderer.draw(
    f.arena.canvas,
    f.frame,
    0.016,
    { ...f.options, quality: 'off' },
    undefined,
    f.action.canvas,
    f.foreground.canvas,
  );
  expect(f.foreground.canvas.style.visibility).toBe('hidden');
  expect(f.foreground.ctx.clearRect).toHaveBeenCalledTimes(2);
  f.renderer.dispose();
});

it('retains the original canvas ordering when no separate fragment surface is available', () => {
  const f = fixture();
  f.renderer.draw(f.arena.canvas, f.frame, 0.016, f.options, undefined, f.action.canvas);
  expect(vi.mocked(drawBattleActions).mock.calls[0]?.[3]).toBeUndefined();
  expect(defense.draw).toHaveBeenCalledWith(f.arena.ctx);
  f.renderer.dispose();
});

it('renders an attached shield toward the opponent and updates it after either fighter moves', () => {
  const f = fixture();
  const placement = vi.spyOn(shieldPlacement, 'shieldBuffPlacement');
  const portrait = { image: 'fighter.png', scale: 1 };
  const player: ArenaActor = {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
    buffs: [
      {
        name: 'Shield',
        icon: '',
        canStack: true,
        stacks: 100,
        stats: undefined,
        combatImage: { position: 'shield', image: 'shield.png' },
      },
    ],
  };
  const enemy: ArenaActor = { ...player, id: 'enemy', side: 'enemy', buffs: [] };
  f.frame.scene = { actors: [player, enemy], player: 'player', enemy: 'enemy', round: 1 };
  const options = { ...f.options, accessible: true };
  f.renderer.draw(f.arena.canvas, f.frame, 0.016, options);
  expect(placement).toHaveBeenCalled();
  const owner = f.renderer.motion.bodies.get('player'),
    foe = f.renderer.motion.bodies.get('enemy');
  if (!owner || !foe) throw new Error('Missing fighters');
  owner.position = { x: 700, y: 550 };
  foe.position = { x: 300, y: 500 };
  f.renderer.draw(f.arena.canvas, { ...f.frame, clock: 2 }, 0.016, options);
  expect(placement.mock.lastCall?.[0]).toEqual(owner.position);
  expect(placement.mock.lastCall?.[1]).toEqual(foe.position);
  const result = placement.mock.results.at(-1);
  if (result?.type !== 'return') throw new Error('No shield placement');
  expect(result.value.x).toBeLessThan(owner.position.x);
  expect(result.value.x).toBeGreaterThan(foe.position.x);
  expect([...f.renderer.motion.bodies.values()].map((body) => body.actor.kind)).toEqual([
    'root',
    'root',
  ]);
  f.renderer.dispose();
});

it('moves formations, sky formations and droplets exactly with their owner, including lift', async () => {
  const f = fixture();
  const art = document.createElement('img');
  art.width = art.height = 64;
  const droplet = document.createElement('canvas');
  droplet.width = droplet.height = 90;
  vi.spyOn(vfxImages, 'loadVfxImage').mockImplementation((url) =>
    url === 'formation.png' ? Promise.resolve(art) : new Promise<HTMLImageElement>(() => {}),
  );
  vi.spyOn(dropletArt, 'getDropletArt').mockReturnValue(droplet);
  const portrait = { image: 'fighter.png', scale: 1 };
  const player: ArenaActor = {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    droplets: 1,
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
    buffs: [false, true].map((sky) => ({
      name: sky ? 'Sky formation' : 'Formation',
      icon: '',
      stacks: 1,
      canStack: true,
      stats: undefined,
      combatImage: { position: 'formation', image: 'formation.png', sky },
    })),
  };
  f.frame.scene = { actors: [player], player: 'player', round: 1 };
  const options = { ...f.options, accessible: true };
  f.renderer.draw(f.arena.canvas, f.frame, 0.016, options);
  await Promise.resolve();
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  const before = shadowDraw.mock.calls.map((call) => ({ ...call[1] }));
  expect(before).toHaveLength(3);
  const owner = f.renderer.motion.bodies.get('player');
  if (!owner) throw new Error('Missing owner');
  owner.position = { x: owner.position.x + 340, y: owner.position.y - 70 };
  owner.lift = 45;
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, { ...f.frame, clock: 2 }, 0, options);
  const after = shadowDraw.mock.calls.map((call) => call[1]);
  expect(after).toHaveLength(3);
  for (const [index, sprite] of after.entries()) {
    expect(sprite.x - before[index].x).toBeCloseTo(340);
    expect(sprite.y - before[index].y).toBeCloseTo(-115);
    expect(sprite.groundY - before[index].groundY).toBeCloseTo(-70);
  }
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, { ...f.frame, clock: 3 }, 0.05, options);
  expect(shadowDraw.mock.calls.map((call) => ({ x: call[1].x, y: call[1].y }))).not.toEqual(
    after.map((sprite) => ({ x: sprite.x, y: sprite.y })),
  );
  f.renderer.dispose();
});

it('paints the player after a transient idle portrait load failure', async () => {
  const f = fixture();
  const image = document.createElement('img');
  image.width = image.height = 64;
  const loadPortrait = vi
    .fn<() => Promise<HTMLImageElement>>()
    .mockRejectedValueOnce(new Error('Image decode failed'))
    .mockResolvedValue(image);
  vi.spyOn(vfxImages, 'loadVfxImage').mockImplementation((url) =>
    url === 'idle7.webp' ? loadPortrait() : new Promise<HTMLImageElement>(() => {}),
  );
  const paint = vi.spyOn(ArenaFilteredArtwork.prototype, 'draw').mockImplementation(() => {});
  const pose = { image: 'idle7.webp', scale: 1 };
  const player: ArenaActor = {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    buffs: [],
    portraits: {
      idle: pose,
      support: pose,
      defensive: pose,
      utility: pose,
      aggressive: pose,
      offensive: pose,
      hit: pose,
    },
  };
  f.frame.scene = { actors: [player], player: 'player', round: 14 };
  const draw = () =>
    f.renderer.draw(f.arena.canvas, f.frame, 0, {
      ...f.options,
      accessible: true,
      quality: 'off',
    });
  draw();
  expect(paint).not.toHaveBeenCalled();
  await vi.waitFor(() => {
    draw();
    expect(paint.mock.calls.some((call) => call[1] === image)).toBe(true);
  });
  expect(loadPortrait).toHaveBeenCalledTimes(2);
  f.renderer.dispose();
});

it.each(['blue', 'gray'] as const)(
  'renders %s ghosts with the glitch shader and falls back while loading',
  async (ghostly) => {
    const f = fixture();
    defense.active = false;
    const art = document.createElement('img');
    art.width = art.height = 64;
    vi.spyOn(vfxImages, 'loadVfxImage').mockImplementation((url) =>
      url === 'fighter.png' ? Promise.resolve(art) : new Promise<HTMLImageElement>(() => {}),
    );
    vi.spyOn(BattleLighting.prototype, 'surface').mockImplementation(() => {});
    const fallback = vi.spyOn(ArenaFilteredArtwork.prototype, 'draw').mockImplementation(() => {});
    const registration: avatarRenderer.CanvasRegistration = {
      setImage: vi.fn(),
      setEffect: vi.fn(),
      setTime: vi.fn(),
      isReady: vi.fn(() => false),
      resize: vi.fn(),
      dispose: vi.fn(),
    };
    const register = vi.spyOn(avatarRenderer, 'registerShaderCanvas').mockReturnValue(registration);
    const portrait = { image: 'fighter.png', scale: 1 };
    const player: ArenaActor = {
      id: 'player',
      name: 'Player',
      instance: 0,
      side: 'player',
      kind: 'root',
      slot: 0,
      waiting: false,
      hp: 100,
      alive: true,
      scale: 1,
      techniques: [],
      ghostly,
      portraits: {
        idle: portrait,
        support: portrait,
        defensive: portrait,
        utility: portrait,
        aggressive: portrait,
        offensive: portrait,
        hit: portrait,
      },
      buffs: [
        {
          name: 'Glitch',
          icon: '',
          stacks: 1,
          canStack: false,
          stats: undefined,
          combatImage: { position: 'avatarEffect', effect: 'glitch' },
        },
      ],
    };
    f.frame.scene = { actors: [player], player: 'player', round: 1 };
    const options = { ...f.options, quality: 'medium', accessible: true } as const;
    const draw = () => f.renderer.draw(f.arena.canvas, f.frame, 0, options);
    draw();
    await Promise.resolve();
    draw();
    expect(register).toHaveBeenCalledOnce();
    expect(register.mock.calls[0][4]).toEqual({ offscreen: true });
    expect(registration.setEffect).toHaveBeenCalledWith('glitch');
    expect(registration.setTime).toHaveBeenCalledWith(f.frame.clock);
    expect(fallback).toHaveBeenCalled();
    vi.mocked(registration.isReady).mockReturnValue(true);
    const invalidate = vi.spyOn(f.renderer, 'invalidate');
    register.mock.calls[0][5]?.();
    expect(invalidate).toHaveBeenCalledOnce();
    const shader = register.mock.calls[0][0];
    let shaderFilter: string | undefined;
    let shaderOpacity: number | undefined;
    vi.mocked(f.arena.ctx.drawImage).mockImplementation((image) => {
      if (image === shader) {
        shaderFilter = f.arena.ctx.filter;
        shaderOpacity = f.arena.ctx.globalAlpha;
      }
    });
    draw();
    expect(shaderFilter).toBe(GHOSTLY_EFFECTS[ghostly].filter);
    expect(shaderOpacity).toBe(GHOSTLY_EFFECTS[ghostly].opacity);
    f.frame.scene = { ...f.frame.scene, actors: [{ ...player, buffs: [] }] };
    draw();
    expect(registration.dispose).toHaveBeenCalledOnce();
    f.renderer.dispose();
  },
);

it.each([false, true])('aims and recoils the cannon with twin barrels = %s', async (combined) => {
  const f = fixture();
  const Matrix = vi.fn<new () => DOMMatrix>();
  f.arena.ctx.getTransform = vi.fn(() => new Matrix());
  defense.active = false;
  const art = document.createElement('img');
  art.width = 120;
  art.height = 60;
  vi.spyOn(vfxImages, 'loadVfxImage').mockResolvedValue(art);
  vi.spyOn(BattleLighting.prototype, 'surface').mockImplementation(() => {});
  vi.spyOn(ArenaFilteredArtwork.prototype, 'draw').mockImplementation(() => {});
  const effect = forgeShardCannon.effects.find(
    (entry) => entry.kind === 'buffSelf' && !entry.hideBuff,
  );
  if (effect?.kind !== 'buffSelf') throw new Error('Missing cannon');
  const cannon = { ...effect.buff, stacks: 1 };
  const portrait = { image: 'fighter.png', scale: 1 };
  const player: ArenaActor = {
    id: 'player',
    name: 'Player',
    instance: 0,
    side: 'player',
    kind: 'root',
    slot: 0,
    waiting: false,
    hp: 100,
    alive: true,
    scale: 1,
    techniques: [],
    buffs: combined ? [cannon, splinterBoreBuff] : [cannon],
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
  };
  const enemy: ArenaActor = { ...player, id: 'enemy', side: 'enemy', buffs: [] };
  f.frame.scene = { actors: [player, enemy], player: 'player', enemy: 'enemy', round: 1 };
  const options = { ...f.options, quality: 'low' as const };
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  await Promise.resolve();
  const action = fragmentCannonVfx.attack[0];
  const choreography = createActionChoreography(action, 0.5, 1);
  const event: ArenaEvent = {
    id: 1,
    revision: 1,
    scene: f.frame.scene,
    source: 'player',
    target: 'enemy',
    pose: 'idle',
    attack: true,
    dodged: false,
    duration: 1,
    contact: 0.5,
    deaths: [],
    important: false,
    priority: 0,
    commit: false,
    emitterBuff: cannon,
    twinCannon: combined,
    cue: {
      technique: forgeShardCannon,
      attack: true,
      emitter: buffVfxEmitter(cannon, { entityType: 'Player' }),
    },
    selections: [
      {
        definition: fragmentCannonVfx,
        action,
        choreography,
        strength: 0.5,
        share: 1,
        support: false,
      },
    ],
  };
  f.frame.clock = 3;
  f.frame.started = [event];
  f.frame.layers = [{ event, elapsed: choreography.charge * 0.6, impacted: false, rate: 1 }];
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  const kicked = shadowDraw.mock.calls[0]?.[1];
  expect(kicked).toBeDefined();
  expect(f.renderer.motion.aims.has(event.id)).toBe(true);
  f.frame.started = [];
  f.frame.layers = [
    {
      event,
      elapsed:
        (choreography.charge + (choreography.travel - 0.18) / (choreography.count - 1) / 2) * 0.6,
      impacted: false,
      rate: 1,
    },
  ];
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  const recovered = shadowDraw.mock.calls[0]?.[1];
  if (!kicked || !recovered) throw new Error('Missing cannon artwork');
  expect(Math.hypot(recovered.x - kicked.x, recovered.y - kicked.y)).toBeCloseTo(3);
  const target = f.renderer.motion.bodies.get('enemy');
  if (!target) throw new Error('Missing target');
  target.position.y -= 200;
  f.frame.started = [event];
  shadowDraw.mockClear();
  f.renderer.draw(f.arena.canvas, f.frame, 0, options);
  expect(shadowDraw.mock.calls[0]?.[1].angle).not.toBeCloseTo(recovered.angle ?? 0);
  f.renderer.dispose();
});
