import { describe, expect, it } from 'vitest';
import { customPortraitTransform } from './customPortraitTransform';
import { resolveImagePack } from './resolveImagePack';

describe('shared custom portrait framing', () => {
  it.each([0.5, 0.75, 1, 2])('keeps the same center at zoom %s', (idleScale) => {
    expect(customPortraitTransform({ idleScale })).toBe(
      `translate(-25%, ${-100 / 6}%) scale(0.9) translate(0%, 25%) scale(${idleScale}) scaleX(1)`,
    );
  });

  it('uses the active portrait offsets and flip without separate screen settings', () => {
    const pose = resolveImagePack({
      idle: 'player.png',
      idleScale: 0.75,
      flipX: true,
      variants: [{ condition: '1', idleOffset: { x: 40, y: -20 } }],
    });
    expect(customPortraitTransform(pose)).toBe(
      `translate(-25%, ${-100 / 6}%) scale(0.9) translate(10%, 20%) scale(0.75) scaleX(-1)`,
    );
  });
});
