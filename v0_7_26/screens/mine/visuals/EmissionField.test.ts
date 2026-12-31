import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEmissionField, type EmissionSource } from './EmissionField';
import type { SceneFrame } from './VisualTypes';

beforeEach(() => {
  vi.stubGlobal('document', {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => ({
        createImageData: (width: number, height: number): ImageData => ({
          width,
          height,
          data: new Uint8ClampedArray(width * height * 4),
          colorSpace: 'srgb',
        }),
        putImageData() {},
      }),
    }),
  });
});
afterEach(() => vi.unstubAllGlobals());

const frame: SceneFrame = {
  bounds: { left: 0, top: 0, right: 800, bottom: 600 },
  scene: { key: 'selection', revision: 1, nodes: [], paths: [] },
  width: 800,
  height: 600,
  time: 0,
  motion: false,
};
const view = { x: 0, y: 0, scale: 1 };
const source: EmissionSource = {
  key: 'stone',
  x: 160,
  y: 200,
  radius: 120,
  power: 1,
  r: 1,
  g: 1,
  b: 1,
};

function freshSample(changed: EmissionSource, x: number, y: number): number {
  const emission = createEmissionField();
  emission.update(frame, view, [changed]);
  const result = emission.sample(x, y);
  emission.dispose();
  return result;
}

describe('mine emission field invalidation', () => {
  it.each([{ x: 650 }, { y: 480 }])(
    'moves a source without leaving stale light at its old position: %j',
    (position) => {
      const emission = createEmissionField();
      const field = emission.update(frame, view, [source]);
      const revision = field.revision;
      expect(emission.sample(source.x, source.y)).toBeGreaterThan(0);
      const changed = { ...source, ...position };
      emission.update(frame, view, [changed]);
      expect(field.revision).toBe(revision + 1);
      expect(emission.sample(source.x, source.y)).toBe(0);
      expect(emission.sample(changed.x, changed.y)).toBe(
        freshSample(changed, changed.x, changed.y),
      );
      emission.dispose();
    },
  );

  it('rebuilds when only the source radius changes', () => {
    const emission = createEmissionField();
    const field = emission.update(frame, view, [source]);
    const revision = field.revision;
    expect(emission.sample(source.x + 160, source.y)).toBe(0);
    const changed = { ...source, radius: 260 };
    emission.update(frame, view, [changed]);
    expect(field.revision).toBe(revision + 1);
    expect(emission.sample(source.x + 160, source.y)).toBeGreaterThan(0);
    expect(emission.sample(source.x + 160, source.y)).toBe(
      freshSample(changed, source.x + 160, source.y),
    );
    emission.dispose();
  });

  it('reuses the field for equivalent recreated sources', () => {
    const emission = createEmissionField();
    const field = emission.update(frame, view, [source]);
    const revision = field.revision;
    emission.update(frame, view, [{ ...source }]);
    expect(field.revision).toBe(revision);
    emission.dispose();
  });
});
