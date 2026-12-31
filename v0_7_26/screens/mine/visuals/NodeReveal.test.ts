import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createNodeReveal } from './NodeReveal';
import type { SceneFrame, SceneNode } from './VisualTypes';

class MaskSurface {
  width = 0;
  height = 0;
  pixels = new Uint8ClampedArray(0);
  getContext() {
    return {
      createImageData: (width: number, height: number): ImageData => ({
        width,
        height,
        data: new Uint8ClampedArray(width * height * 4),
        colorSpace: 'srgb',
      }),
      putImageData: (image: ImageData) => {
        this.pixels = new Uint8ClampedArray(image.data);
      },
    };
  }
}
let surfaces: MaskSurface[];
beforeEach(() => {
  surfaces = [];
  vi.stubGlobal('document', {
    createElement: () => {
      const surface = new MaskSurface();
      surfaces.push(surface);
      return surface;
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

function node(x: number, y: number): SceneNode {
  return {
    id: `${x},${y}`,
    key: `${x},${y}`,
    position: { x, y },
    x,
    y,
    size: 55,
    name: 'Ore',
    kind: 'ore',
    icon: '',
    rarity: 'mundane',
    reached: false,
    unique: false,
  };
}
function frame(x: number, y: number, scale = 1): SceneFrame {
  return {
    width: 800,
    height: 600,
    bounds: { left: x, top: y, right: x + 800 / scale, bottom: y + 600 / scale },
    scene: {
      key: '0,0,2,2,1',
      revision: 1,
      nodes: [node(180, 240), node(650, 370), node(-280, -180), node(1200, 900)],
      paths: [
        {
          key: 'a',
          source: 'a',
          target: 'b',
          reached: false,
          points: [
            [-300, 50],
            [650, 50],
            [650, 370],
          ],
        },
        {
          key: 'b',
          source: 'b',
          target: 'c',
          reached: false,
          points: [
            [850, 500],
            [160, 500],
            [160, -200],
          ],
        },
        {
          key: 'diagonal',
          source: 'c',
          target: 'd',
          reached: false,
          points: [
            [100, 400],
            [700, 100],
          ],
        },
      ],
    },
    shadowMode: 'repel',
    motion: false,
    time: 0,
  };
}
function freshPixels(input: SceneFrame, scale: number): Uint8ClampedArray {
  const mask = createNodeReveal();
  mask.update(input, { x: input.bounds.left, y: input.bounds.top, scale });
  const pixels = surfaces.at(-1)?.pixels;
  mask.dispose();
  if (!pixels) throw new Error('No mask pixels');
  return pixels;
}

describe('incremental mine shadow mask', () => {
  it('matches a complete bake while panning in every direction, including negative coordinates', () => {
    const mask = createNodeReveal();
    const surface = surfaces.at(-1);
    for (const [x, y] of [
      [0, 0],
      [200, 0],
      [200, 200],
      [-100, 400],
      [-400, -100],
      [0, 0],
      [1800, 2500],
    ]) {
      const input = frame(x ?? 0, y ?? 0);
      mask.update(input, { x: input.bounds.left, y: input.bounds.top, scale: 1 });
      expect(surface?.pixels).toEqual(freshPixels(input, 1));
    }
    mask.dispose();
  }, 20000);

  it('rebakes when geometry, zoom, size or reveal mode changes', () => {
    const mask = createNodeReveal();
    const surface = surfaces.at(-1);
    for (const scale of [1, 0.3, 1.5]) {
      for (const mode of ['near', 'repel']) {
        const input = frame(230, -170, scale);
        input.shadowMode = mode === 'near' ? 'near' : 'repel';
        input.scene.revision = scale + (mode === 'near' ? 4 : 8);
        input.scene.nodes = [node(370, 200)];
        input.bounds.right += 100;
        mask.update(input, { x: 230, y: -170, scale });
        expect(surface?.pixels).toEqual(freshPixels(input, scale));
      }
    }
    mask.dispose();
  }, 20000);

  it('uses the explicit geometry revision instead of parsing the selection key', () => {
    const mask = createNodeReveal();
    const surface = surfaces.at(-1);
    const input = frame(0, 0);
    const view = { x: 0, y: 0, scale: 1 };
    mask.update(input, view);
    const initialBuilds = mask.builds();
    input.scene.key = 'an-opaque-selection-key';
    mask.update(input, view);
    expect(mask.builds()).toBe(initialBuilds);
    input.scene.nodes = [node(350, 240)];
    input.scene.paths = [];
    input.scene.revision++;
    mask.update(input, view);
    expect(mask.builds()).toBe(initialBuilds + 1);
    expect(surface?.pixels).toEqual(freshPixels(input, 1));
    mask.dispose();
  });

  it('can rebake after disposal even if the supplied geometry revision is unchanged', () => {
    const mask = createNodeReveal();
    const surface = surfaces.at(-1);
    const input = frame(0, 0);
    mask.update(input, { x: 0, y: 0, scale: 1 });
    mask.dispose();
    input.scene.nodes = [];
    input.scene.paths = [];
    mask.update(input, { x: 0, y: 0, scale: 1 });
    expect(surface?.pixels).toEqual(freshPixels(input, 1));
    mask.dispose();
  });
});
