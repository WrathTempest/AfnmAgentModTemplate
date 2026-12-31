// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import {
  bakedAvatarBounds,
  registerBakedAlignmentGeometry,
  registerBakedAvatarBounds,
  registerBakedBeamGeometry,
  registerBakedSpriteBounds,
} from './bakedCombatArt';

const bounds = { left: 1, right: 8, top: 2, bottom: 9 };

afterEach(() => vi.unstubAllGlobals());

it('loads baked asset registrations in assessment workers without a document', () => {
  vi.stubGlobal('document', undefined);
  // The assessment environment supplies window for React Refresh, but no DOM.
  expect(typeof window).toBe('object');
  for (const source of ['./sprite.png', '/src/assets/sprite.png', 'data:image/png;base64,AA==']) {
    expect(() => {
      registerBakedAvatarBounds(source, 10, 10, bounds);
      registerBakedSpriteBounds(source, 10, 10, 1, 1, 1, bounds);
      registerBakedBeamGeometry(source, 10, 10, 1, 1, 1, {
        ...bounds,
        coreY: 5,
        coreHeight: 3,
      });
      registerBakedAlignmentGeometry(
        source,
        10,
        10,
        1,
        1,
        1,
        { alphaThreshold: 12, rowDensity: 0.1, contentWidth: 100, padding: 2 },
        { ...bounds, scale: 1, centers: [] },
      );
    }).not.toThrow();
  }
});

it('matches relative asset registrations to absolute image URLs in the renderer', () => {
  const image = document.createElement('img');
  image.src = './renderer-avatar.png';
  image.width = 10;
  image.height = 10;
  registerBakedAvatarBounds('./renderer-avatar.png', 10, 10, bounds);
  expect(bakedAvatarBounds(image)).toEqual({ width: 10, height: 10, value: bounds });
  image.width = 20;
  expect(bakedAvatarBounds(image)).toBeUndefined();
});
