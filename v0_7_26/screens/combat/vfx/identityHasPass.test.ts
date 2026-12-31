import { expect, it } from 'vitest';
import { identityHasPass } from './vfxRenderer';
import type { VfxIdentity, VfxSprite } from '../../../types/vfx';

const sprite: VfxSprite = {
  name: 'test',
  image: 'test.png',
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
};
const empty: VfxIdentity = { name: 'test', layers: [] };

it('omits empty passes and keeps painted layers on their declared side', () => {
  expect(identityHasPass(empty, false)).toBe(false);
  expect(identityHasPass(empty, true)).toBe(false);
  const back: VfxIdentity = {
    ...empty,
    layers: [{ sprite, layer: 'back', x: 0, y: 0, width: 10, height: 10 }],
  };
  expect(identityHasPass(back, false)).toBe(true);
  expect(identityHasPass(back, true)).toBe(false);
  expect(
    identityHasPass(
      { ...back, layers: back.layers.map((layer) => ({ ...layer, layer: 'front' })) },
      true,
    ),
  ).toBe(true);
});

it('preserves silhouettes, body materials and ribbons independently of sprite layers', () => {
  const outline = { ...empty, outline: { colour: '#fff', thickness: 1, alpha: 1 } };
  expect(identityHasPass(outline, false)).toBe(true);
  expect(identityHasPass(outline, true)).toBe(false);
  const body = { ...empty, body: { sprite, alpha: 1 } };
  expect(identityHasPass(body, true)).toBe(true);
  expect(identityHasPass(body, false)).toBe(false);
  const ribbons: VfxIdentity = {
    ...empty,
    ribbons: { sprite, count: 1, radius: 10, height: 10, width: 1, alpha: 1, speed: 1, waves: 1 },
  };
  expect(identityHasPass(ribbons, false)).toBe(true);
  expect(identityHasPass(ribbons, true)).toBe(false);
  expect(identityHasPass({ ...ribbons, ribbons: { ...ribbons.ribbons!, count: 0 } }, false)).toBe(
    false,
  );
});

it('keeps orbiting particles on both sides only when something can be drawn', () => {
  const particles = {
    sprites: [sprite],
    count: 1,
    width: 10,
    height: 10,
    speed: 1,
    size: 1,
    alpha: 1,
  };
  for (const front of [false, true]) {
    expect(identityHasPass({ ...empty, particles }, front)).toBe(true);
    expect(identityHasPass({ ...empty, particles: { ...particles, count: 0 } }, front)).toBe(false);
    expect(identityHasPass({ ...empty, particles: { ...particles, sprites: [] } }, front)).toBe(
      false,
    );
  }
});
