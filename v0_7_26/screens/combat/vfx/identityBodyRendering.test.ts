// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VfxIdentity, VfxSprite } from '../../../types/vfx';
import { drawVfxIdentityBody, ensureIdentityArt, retainCombatVfxResources } from './vfxRenderer';
import { loadVfxImage } from './vfxImages';

vi.mock('./vfxImages', () => ({ loadVfxImage: vi.fn(), clearVfxImages: vi.fn() }));

let release: (() => void) | undefined;

async function fixture() {
  release = retainCombatVfxResources();
  const create = document.createElement.bind(document);
  const image = create('img');
  image.width = image.height = 1536;
  const spriteImage = create('img');
  spriteImage.width = spriteImage.height = 64;
  vi.mocked(loadVfxImage).mockResolvedValue(spriteImage);
  const sprite: VfxSprite = {
    name: 'mask test',
    image: 'mask-test.png',
    kind: 'aura',
    columns: 1,
    rows: 1,
    frames: 1,
    content: { x: 0, y: 0, width: 64, height: 64 },
  };
  const identity: VfxIdentity = {
    name: 'mask test',
    layers: [],
    outline: { colour: '#ff3851', thickness: 1.2, alpha: 0.65 },
    body: { sprite, alpha: 0.85, blend: 'screen' },
  };
  await ensureIdentityArt([identity]);
  const canvases: HTMLCanvasElement[] = [];
  const transform = { a: 0.8, b: 0, c: 0, d: 0.8, e: 0, f: 0 };
  function context() {
    const stack: { alpha: number; blend: GlobalCompositeOperation }[] = [];
    let blend: GlobalCompositeOperation = 'source-over';
    const result = {
      globalAlpha: 1,
      get globalCompositeOperation() {
        return blend;
      },
      set globalCompositeOperation(value: GlobalCompositeOperation) {
        blend = value;
      },
      getTransform: () => ({ ...transform }),
      drawImage: vi.fn(),
      fillRect: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      setTransform: vi.fn(),
      beginPath: vi.fn(),
      rect: vi.fn(),
      clip: vi.fn(),
      save: () => {
        stack.push({ alpha: result.globalAlpha, blend: result.globalCompositeOperation });
      },
      restore: () => {
        const saved = stack.pop();
        if (saved) {
          result.globalAlpha = saved.alpha;
          result.globalCompositeOperation = saved.blend;
        }
      },
    };
    return result;
  }
  const target = create('canvas');
  const main = context();
  Object.defineProperty(target, 'getContext', { value: () => main });
  vi.stubGlobal('document', {
    createElement: () => {
      const canvas = create('canvas');
      canvases.push(canvas);
      Object.defineProperty(canvas, 'getContext', { value: () => context() });
      return canvas;
    },
  });
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('Missing test canvas');
  const draw = () => {
    drawVfxIdentityBody(ctx, identity, image, -70, -140, 140, 140, false);
    drawVfxIdentityBody(ctx, identity, image, -70, -140, 140, 140, true);
  };
  return { image, identity, ctx, main, canvases, transform, draw };
}

afterEach(() => {
  release?.();
  release = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('portrait identity masks', () => {
  it('sizes masks for the display while retaining the original portrait and blend mode', async () => {
    const f = await fixture();
    f.draw();
    expect(f.canvases).toHaveLength(3);
    expect(f.canvases[0].width).toBe(256);
    expect(f.canvases[2].width).toBe(256);
    expect(f.canvases.every((canvas) => canvas.width < 512 && canvas.height < 512)).toBe(true);
    expect(f.image.width).toBe(1536);
    expect(f.main.globalAlpha).toBe(1);
    expect(f.main.globalCompositeOperation).toBe('source-over');
    expect(f.main.rect).toHaveBeenCalledWith(-70, -140, 140, 140);
  });

  it('reuses masks throughout breathing and upgrades their detail when zoomed in', async () => {
    const f = await fixture();
    for (let i = 0; i < 100; i++) {
      f.transform.d = 0.8 * (1 + Math.sin(i) * 0.01);
      f.draw();
    }
    expect(f.canvases).toHaveLength(3);
    f.transform.a = f.transform.d = 8;
    f.draw();
    expect(f.canvases).toHaveLength(5);
    expect(f.canvases[2].width).toBe(1536);
    f.transform.a = f.transform.d = 0.8;
    f.draw();
    expect(f.canvases).toHaveLength(5);
  });

  it('does not allocate artwork for identity passes without a body or outline', async () => {
    const f = await fixture();
    const identity: VfxIdentity = { name: 'empty', layers: [] };
    drawVfxIdentityBody(f.ctx, identity, f.image, 0, 0, 140, 140, false);
    drawVfxIdentityBody(f.ctx, identity, f.image, 0, 0, 140, 140, true);
    expect(f.canvases).toHaveLength(0);
  });

  it('reuses outline masks when the drawn portrait itself breathes', async () => {
    const f = await fixture();
    for (let i = 0; i < 300; i++) {
      drawVfxIdentityBody(
        f.ctx,
        f.identity,
        f.image,
        -70,
        -140,
        140,
        140 * (1 + Math.sin(i) * 0.004),
        false,
      );
    }
    // One coloured silhouette and one expanded outline, independent of animation phase.
    expect(f.canvases).toHaveLength(2);
  });
});
