// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BattleStaticArtwork } from './staticArtwork';

function fixture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const layerCanvas = document.createElement('canvas');
  const transform = { a: 1.2, b: 0, c: 0, d: 1.2, e: -135, f: -190 };
  const target = {
    canvas,
    getTransform: vi.fn(() => ({ ...transform })),
    setTransform: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
  };
  const layer = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    shadowBlur: 0,
    filter: 'none',
  };
  Object.defineProperty(canvas, 'getContext', { value: () => target });
  Object.defineProperty(layerCanvas, 'getContext', { value: () => layer });
  const image = new Image();
  const create = vi.fn(() => layerCanvas);
  vi.stubGlobal('document', { createElement: create });
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Missing test context');
  return {
    artwork: new BattleStaticArtwork(),
    canvas,
    layerCanvas,
    ctx,
    transform,
    target,
    layer,
    image,
    create,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('battle static artwork', () => {
  const badge = {
    colour: '#edc069',
    centreStop: 0.5,
    outerStop: 1,
    outline: 'none',
    selected: false,
  };

  it('reuses badge backgrounds across units and keeps selection in a separate variant', () => {
    const { artwork, ctx, layer, target, create } = fixture();
    const selected = { ...badge, selected: true };
    artwork.drawBadge(ctx, 'fist:striker', badge, 100, 200);
    artwork.drawBadge(ctx, 'fist:striker', selected, 300, 200);
    artwork.drawBadge(ctx, 'fist:striker', badge, 500, 200);
    artwork.drawBadge(ctx, 'fist:striker', selected, 700, 200);
    expect(layer.createRadialGradient).toHaveBeenCalledTimes(2);
    expect(target.drawImage).toHaveBeenCalledTimes(4);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('refreshes badges when artwork finishes loading and when scale changes', () => {
    const { artwork, ctx, layer, image, transform, create } = fixture();
    const role = vi.spyOn(artwork, 'drawRoleIcon').mockImplementation(() => {});
    artwork.drawBadge(ctx, 'fist:striker', badge, 0, 0);
    const loaded = { ...badge, role: image, ornament: image };
    artwork.drawBadge(ctx, 'fist:striker', loaded, 0, 0);
    artwork.drawBadge(ctx, 'fist:striker', loaded, 0, 0);
    transform.e += 20;
    artwork.drawBadge(ctx, 'fist:striker', loaded, 20, 0);
    expect(layer.createRadialGradient).toHaveBeenCalledTimes(2);
    transform.a = transform.d = 2;
    artwork.drawBadge(ctx, 'fist:striker', loaded, 20, 0);
    expect(layer.createRadialGradient).toHaveBeenCalledTimes(3);
    expect(role).toHaveBeenCalledTimes(4);
    expect(create).toHaveBeenCalledTimes(1);
    expect(layer.stroke).toHaveBeenCalledTimes(1);
  });

  it('rasterizes the arena shadow once and reuses it at device-pixel size', () => {
    const { artwork, ctx, image, layer, target, layerCanvas } = fixture();
    artwork.drawArena(ctx, image);
    artwork.drawArena(ctx, image);
    expect(layer.drawImage).toHaveBeenCalledTimes(1);
    expect(layer.shadowBlur).toBe(28);
    expect(layerCanvas.width).toBe(1920);
    expect(layerCanvas.height).toBe(1080);
    expect(target.drawImage).toHaveBeenCalledTimes(2);
    expect(target.drawImage).toHaveBeenLastCalledWith(layerCanvas, 0, 0);
    expect(target.setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
    expect(target.restore).toHaveBeenCalledTimes(2);
  });

  it('rebuilds the same arena surface after pan, zoom, resize and artwork changes', () => {
    const { artwork, ctx, image, layer, transform, canvas, create } = fixture();
    artwork.drawArena(ctx, image);
    transform.e += 20;
    artwork.drawArena(ctx, image);
    transform.a = transform.d = 2;
    artwork.drawArena(ctx, image);
    canvas.width *= 2;
    artwork.drawArena(ctx, image);
    const replacement = new Image();
    artwork.drawArena(ctx, replacement);
    expect(layer.drawImage).toHaveBeenCalledTimes(5);
    expect(create).toHaveBeenCalledTimes(1);
    expect(layer.setTransform).toHaveBeenLastCalledWith(transform);
  });

  it('filters a tightly sized role icon once while letting it move freely', () => {
    const { artwork, ctx, image, layer, target, layerCanvas, transform } = fixture();
    artwork.drawRoleIcon(ctx, image, 'drop-shadow(1px 0 0 black)', 100, 200);
    transform.e += 10;
    artwork.drawRoleIcon(ctx, image, 'drop-shadow(1px 0 0 black)', 300, 400);
    expect(layer.drawImage).toHaveBeenCalledTimes(1);
    expect(layer.filter).toBe('drop-shadow(1px 0 0 black)');
    expect(layerCanvas.width).toBe(Math.ceil(22 * transform.a) + 8);
    expect(target.drawImage).toHaveBeenLastCalledWith(
      layerCanvas,
      300 - 4 / transform.a,
      400 - 4 / transform.a,
      layerCanvas.width / transform.a,
      layerCanvas.height / transform.a,
    );
  });

  it('refreshes role icons for zoom and DPR changes without retaining old scales', () => {
    const { artwork, ctx, image, layer, transform, create } = fixture();
    artwork.drawRoleIcon(ctx, image, 'none', 0, 0);
    transform.a = transform.d = 2;
    artwork.drawRoleIcon(ctx, image, 'none', 0, 0);
    artwork.drawRoleIcon(ctx, image, 'none', 0, 0);
    expect(layer.drawImage).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenCalledTimes(1);
  });
});
