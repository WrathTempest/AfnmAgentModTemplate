// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VfxIdentity, VfxSprite } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import { ActionSpriteCommands } from './actionSpriteRenderer';
import { drawChoreographyRibbon, ensureVfxSprite } from './choreographyArt';
import { drawVfxIdentity, retainCombatVfxResources } from './vfxRenderer';
import { loadVfxImage } from './vfxImages';
import { BEAST_PUPPET_FILTER, GHOSTLY_EFFECTS } from '../ghostlyEffect';

vi.mock('./vfxImages', () => ({ loadVfxImage: vi.fn(), clearVfxImages: vi.fn() }));

type Matrix = Pick<DOMMatrix, 'a' | 'b' | 'c' | 'd' | 'e' | 'f'>;
const initial: Matrix = { a: 1.2, b: 0.25, c: -0.1, d: 0.9, e: 73, f: -21 };

function context(fast: boolean, initialAlpha = 0.75) {
  let matrix = { ...initial };
  let alpha = initialAlpha;
  const stack: (Matrix & { alpha: number; filter: string })[] = [];
  const draws: { matrix: Matrix; alpha: number }[] = [];
  const ctx: ActionDrawContext &
    Pick<
      CanvasRenderingContext2D,
      'filter' | 'clearRect' | 'imageSmoothingEnabled' | 'imageSmoothingQuality' | 'rect' | 'clip'
    > = {
    get globalAlpha() {
      return alpha;
    },
    set globalAlpha(value: number) {
      alpha = value;
    },
    globalCompositeOperation: 'source-over',
    shadowBlur: 0,
    shadowColor: 'transparent',
    filter: 'none',
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    save: vi.fn(() => {
      stack.push({ ...matrix, alpha, filter: ctx.filter });
    }),
    restore: vi.fn(() => {
      const saved = stack.pop();
      if (!saved) return;
      const { alpha: savedAlpha, filter: savedFilter, ...savedMatrix } = saved;
      ctx.filter = savedFilter;
      alpha = savedAlpha;
      matrix = savedMatrix;
    }),
    translate: vi.fn((x: number, y: number) => {
      matrix.e += matrix.a * x + matrix.c * y;
      matrix.f += matrix.b * x + matrix.d * y;
    }),
    rotate: vi.fn((angle: number) => {
      const { a, b, c, d } = matrix;
      const cosine = Math.cos(angle),
        sine = Math.sin(angle);
      Object.assign(matrix, {
        a: a * cosine + c * sine,
        b: b * cosine + d * sine,
        c: c * cosine - a * sine,
        d: d * cosine - b * sine,
      });
    }),
    scale: vi.fn((x: number, y: number) => {
      matrix.a *= x;
      matrix.b *= x;
      matrix.c *= y;
      matrix.d *= y;
    }),
    drawImage: vi.fn(() => {
      draws.push({ matrix: { ...matrix }, alpha });
    }),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    strokeStyle: '#fff',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    ...(fast
      ? {
          getTransform: vi.fn(() => ({ ...matrix })),
          setTransform: vi.fn(
            (a: number, b: number, c: number, d: number, e: number, f: number) => {
              matrix = { a, b, c, d, e, f };
            },
          ),
        }
      : {}),
  };
  const canvas = document.createElement('canvas');
  Object.defineProperty(canvas, 'getContext', { value: () => ctx });
  const native = canvas.getContext('2d');
  if (!native) throw new Error('Missing test context');
  return { ctx, native, canvas, draws, matrix: () => matrix };
}

async function prepare(frames = 1) {
  const image = document.createElement('img');
  image.width = 32;
  image.height = 8;
  vi.mocked(loadVfxImage).mockResolvedValue(image);
  const sprite: VfxSprite = {
    name: 'test cord',
    image: 'cord.png',
    kind: 'beam',
    columns: frames,
    rows: 1,
    frames,
    content: { x: 0, y: 0, width: 32 / frames, height: 8 },
  };
  await ensureVfxSprite(sprite);
  return sprite;
}

function sharedFixture(sprite: VfxSprite) {
  const main = context(true, 1);
  const layer = context(true, 1);
  const create = vi.fn(() => layer.canvas);
  vi.stubGlobal('document', { createElement: create });
  const identity: VfxIdentity = {
    name: 'ribbons',
    layers: [],
    ribbons: {
      sprite,
      count: 2,
      radius: 12,
      height: 30,
      width: 2,
      alpha: 0.6,
      speed: 0.3,
      waves: 1.5,
    },
  };
  return { main, layer, create, identity };
}

afterEach(() => {
  const release = retainCombatVfxResources();
  release();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('ribbon transforms', () => {
  it('preserves geometry, source mapping, opacity and caller state with fewer native state operations', async () => {
    const sprite = await prepare();
    const points = [
      { x: 2, y: 3 },
      { x: 5, y: 7 },
      { x: 5, y: 7 },
      { x: -1, y: 4 },
    ];
    const fast = context(true),
      reference = context(false);
    drawChoreographyRibbon(fast.ctx, sprite, points, 2, 0.3, 0.6);
    drawChoreographyRibbon(reference.ctx, sprite, points, 2, 0.3, 0.6);
    expect(fast.draws).toHaveLength(3);
    for (let i = 0; i < fast.draws.length; i++) {
      for (const key of ['a', 'b', 'c', 'd', 'e', 'f'] satisfies (keyof Matrix)[])
        expect(fast.draws[i].matrix[key]).toBeCloseTo(reference.draws[i].matrix[key], 10);
      expect(fast.draws[i].alpha).toBeCloseTo(0.45);
    }
    expect(vi.mocked(fast.ctx.drawImage).mock.calls).toEqual(
      vi.mocked(reference.ctx.drawImage).mock.calls,
    );
    expect(fast.matrix()).toEqual(initial);
    expect(fast.ctx.globalAlpha).toBe(0.75);
    expect(fast.ctx.save).toHaveBeenCalledTimes(1);
    expect(fast.ctx.setTransform).toHaveBeenCalledTimes(3);
    expect(fast.ctx.translate).not.toHaveBeenCalled();
    expect(reference.ctx.save).toHaveBeenCalledTimes(4);
  });

  it('retains the sprite-command path when native matrix APIs are unavailable', async () => {
    const sprite = await prepare();
    const commands = new ActionSpriteCommands();
    commands.reset(1);
    drawChoreographyRibbon(
      commands,
      sprite,
      [
        { x: 0, y: 0 },
        { x: 3, y: 4 },
        { x: 8, y: 4 },
      ],
      2,
      0,
    );
    expect(commands.supported).toBe(true);
    expect(commands.length).toBe(96);
    expect(commands.batches).toHaveLength(1);
    expect(commands.batches[0].count).toBe(12);
  });
});

describe('shared ribbon artwork', () => {
  it.each(['blue', 'gray'] as const)(
    'bounds %s spectral filtering while retaining segment geometry and opacity',
    async (ghostly) => {
      const sprite = await prepare();
      const reference = sharedFixture(sprite);
      drawVfxIdentity(reference.main.native, reference.identity, 1, 1, false);
      vi.unstubAllGlobals();
      const filtered = sharedFixture(sprite);
      filtered.main.native.filter = GHOSTLY_EFFECTS[ghostly].filter;
      drawVfxIdentity(filtered.main.native, filtered.identity, 1, 1, false);
      expect(filtered.layer.draws).toHaveLength(48);
      expect(filtered.main.draws).toHaveLength(1);
      const [, left, top] = vi.mocked(filtered.main.ctx.drawImage).mock.calls[0];
      if (typeof left !== 'number' || typeof top !== 'number')
        throw new Error('Missing layer position');
      for (const [index, draw] of filtered.layer.draws.entries()) {
        const expected = reference.main.draws[index];
        expect(draw.alpha).toBe(expected.alpha);
        expect(draw.matrix.a).toBeCloseTo(expected.matrix.a);
        expect(draw.matrix.b).toBeCloseTo(expected.matrix.b);
        expect(draw.matrix.c).toBeCloseTo(expected.matrix.c);
        expect(draw.matrix.d).toBeCloseTo(expected.matrix.d);
        expect(draw.matrix.e + left).toBeCloseTo(expected.matrix.e);
        expect(draw.matrix.f + top).toBeCloseTo(expected.matrix.f);
      }
      expect(filtered.layer.ctx.filter).toBe(GHOSTLY_EFFECTS[ghostly].filter);
      expect(filtered.layer.ctx.clip).toHaveBeenCalledOnce();
      expect(filtered.main.matrix()).toEqual(initial);
      expect(filtered.main.native.filter).toBe(GHOSTLY_EFFECTS[ghostly].filter);
      expect(reference.main.ctx.clip).not.toHaveBeenCalled();
    },
  );

  it('shares spectral art across integer translations and refreshes it when time changes', async () => {
    const { main, layer, create, identity } = sharedFixture(await prepare());
    main.native.filter = GHOSTLY_EFFECTS.blue.filter;
    drawVfxIdentity(main.native, identity, 1, 1, false);
    main.native.filter = GHOSTLY_EFFECTS.blue.filter;
    main.native.setTransform(
      initial.a,
      initial.b,
      initial.c,
      initial.d,
      initial.e + 500,
      initial.f,
    );
    drawVfxIdentity(main.native, identity, 1, 123, false);
    expect(layer.draws).toHaveLength(48);
    expect(main.draws).toHaveLength(2);
    expect(create).toHaveBeenCalledTimes(1);
    main.native.filter = GHOSTLY_EFFECTS.blue.filter;
    drawVfxIdentity(main.native, identity, 2, 123, false);
    expect(layer.draws).toHaveLength(96);
    expect(layer.ctx.clearRect).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('keeps different spectral opacity, tint and subpixel positions separate', async () => {
    const { main, layer, create, identity } = sharedFixture(await prepare());
    for (const [filter, alpha, shift] of [
      [GHOSTLY_EFFECTS.blue.filter, 0.7, 0],
      [GHOSTLY_EFFECTS.gray.filter, 0.7, 0],
      [GHOSTLY_EFFECTS.blue.filter, 0.5, 0],
      [GHOSTLY_EFFECTS.blue.filter, 0.7, 0.5],
    ] as const) {
      main.native.filter = filter;
      main.native.globalAlpha = alpha;
      main.native.setTransform(
        initial.a,
        initial.b,
        initial.c,
        initial.d,
        initial.e + shift,
        initial.f,
      );
      drawVfxIdentity(main.native, identity, 1, 1, false);
    }
    expect(layer.draws).toHaveLength(192);
    expect(create).toHaveBeenCalledTimes(4);
  });

  it('bounds each beast-puppet segment without changing its geometry or opacity', async () => {
    const sprite = await prepare();
    const reference = sharedFixture(sprite);
    drawVfxIdentity(reference.main.native, reference.identity, 1, 1, false);
    vi.unstubAllGlobals();
    const filtered = sharedFixture(sprite);
    filtered.main.native.filter = BEAST_PUPPET_FILTER;
    drawVfxIdentity(filtered.main.native, filtered.identity, 1, 1, false);
    expect(filtered.main.draws).toEqual(reference.main.draws);
    expect(filtered.main.ctx.clip).toHaveBeenCalledTimes(48);
    for (const [x, y, width, height] of vi.mocked(filtered.main.ctx.rect).mock.calls) {
      expect(x).toBeLessThan(0);
      expect(y).toBeLessThan(0);
      expect(width).toBeGreaterThan(0);
      expect(width).toBeLessThan(30);
      expect(height).toBeGreaterThan(2);
      expect(height).toBeLessThan(15);
    }
    expect(filtered.main.matrix()).toEqual(initial);
    expect(filtered.main.native.filter).toBe(BEAST_PUPPET_FILTER);
  });

  it('composites luminous ribbons against the scene instead of baking their dark matte into a cached layer', async () => {
    const sprite = await prepare();
    sprite.blend = 'screen';
    const { main, layer, create, identity } = sharedFixture(sprite);
    for (const seed of [1, 2, 3]) drawVfxIdentity(main.native, identity, 1, seed, false);
    expect(main.draws).toHaveLength(144);
    expect(layer.draws).toHaveLength(0);
    expect(create).not.toHaveBeenCalled();
  });

  it('prepares identical curves once per time and keeps them in the original back pass', async () => {
    const { main, layer, create, identity } = sharedFixture(await prepare());
    drawVfxIdentity(main.native, identity, 1, 1, false);
    expect(create).not.toHaveBeenCalled();
    drawVfxIdentity(main.native, identity, 1, 2, false);
    drawVfxIdentity(main.native, identity, 1, 3, false);
    expect(layer.draws).toHaveLength(48);
    expect(main.draws).toHaveLength(50);
    drawVfxIdentity(main.native, identity, 2, 1, false);
    drawVfxIdentity(main.native, identity, 2, 2, false);
    expect(layer.draws).toHaveLength(96);
    expect(main.draws).toHaveLength(52);
    drawVfxIdentity(main.native, identity, 2, 2, true);
    expect(main.draws).toHaveLength(52);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('keeps solitary, translucent, filtered and shadowed ribbons on their direct path', async () => {
    const { main, layer, create, identity } = sharedFixture(await prepare());
    for (const time of [1, 2, 3]) drawVfxIdentity(main.native, identity, time, 1, false);
    main.native.globalAlpha = 0.5;
    drawVfxIdentity(main.native, identity, 4, 1, false);
    drawVfxIdentity(main.native, identity, 4, 2, false);
    main.native.globalAlpha = 1;
    main.native.filter = 'brightness(0.5)';
    drawVfxIdentity(main.native, identity, 5, 1, false);
    drawVfxIdentity(main.native, identity, 5, 2, false);
    main.native.filter = 'none';
    main.native.shadowColor = '#000';
    drawVfxIdentity(main.native, identity, 6, 1, false);
    drawVfxIdentity(main.native, identity, 6, 2, false);
    expect(main.draws).toHaveLength(432);
    expect(layer.draws).toHaveLength(0);
    expect(create).not.toHaveBeenCalled();
  });

  it('does not share different sprite-animation phases', async () => {
    const { main, layer, create, identity } = sharedFixture(await prepare(2));
    drawVfxIdentity(main.native, identity, 1, 0, false);
    drawVfxIdentity(main.native, identity, 1, 1, false);
    expect(create).not.toHaveBeenCalled();
    drawVfxIdentity(main.native, identity, 1, 2, false);
    expect(layer.draws).toHaveLength(48);
    drawVfxIdentity(main.native, identity, 1, 3, false);
    expect(layer.draws).toHaveLength(96);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('bounds metadata for solitary drawings at continually changing scales', async () => {
    const { main, create, identity } = sharedFixture(await prepare());
    for (let scale = 1; scale <= 33; scale++) {
      main.native.setTransform(scale / 10, 0, 0, scale / 10, 0, 0);
      drawVfxIdentity(main.native, identity, 1, 1, false);
    }
    main.native.setTransform(0.1, 0, 0, 0.1, 0, 0);
    drawVfxIdentity(main.native, identity, 1, 1, false);
    expect(create).not.toHaveBeenCalled();
  });
});
