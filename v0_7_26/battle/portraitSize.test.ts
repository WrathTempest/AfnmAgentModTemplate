import { describe, expect, it } from 'vitest';
import { resolveImagePack } from '../util/resolveImagePack';
import { battlePortraitSize } from './portraitSize';

const idle = {
  image: { width: 1000, height: 1000 },
  bounds: { width: 400, height: 800 },
};

describe('battle portrait sizing', () => {
  it('applies a compensating pose scale before normalising to the idle height', () => {
    const pose = {
      image: { width: 1000, height: 1000 },
      bounds: { width: 200, height: 400 },
    };
    expect(battlePortraitSize(idle, idle, 100, 1, 1)).toEqual({ width: 50, height: 100 });
    // The art occupies half as much of its canvas. Its authored 2x scale restores its size.
    expect(battlePortraitSize(pose, idle, 100, 2, 1)).toEqual({ width: 50, height: 100 });
  });

  it('contains landscape art in the same square as portrait art', () => {
    const standing = { image: { width: 500, height: 1000 } };
    const landscape = { image: { width: 2000, height: 1000 } };
    expect(battlePortraitSize(landscape, standing, 100, 2, 1)).toEqual({
      width: 200,
      height: 100,
    });
  });

  it('keeps the idle reference size when the whole pack has a non-default scale', () => {
    expect(battlePortraitSize(idle, idle, 64, 0.5, 0.5)).toEqual({ width: 32, height: 64 });
  });

  it('retains scale compensation when a missing pose inherits another pose', () => {
    const pack = resolveImagePack({ idle: 'idle', offensive: 'attack', offensiveScale: 2 });
    const attack = {
      image: { width: 1000, height: 1000 },
      bounds: { width: 200, height: 400 },
    };
    expect(pack.aggressive).toBe('attack');
    expect(battlePortraitSize(attack, idle, 100, pack.aggressiveScale, pack.idleScale)).toEqual({
      width: 50,
      height: 100,
    });
  });
});
