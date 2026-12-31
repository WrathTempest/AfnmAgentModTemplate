import { describe, expect, it } from 'vitest';
import Prando from 'prando';
import { scatterPosition, scatterSprites } from './scatterMotion';

describe('retained scatter motion', () => {
  it('keeps seeded positions stable and spreads releases over 250 ms as stacks are added', () => {
    const sprites = scatterSprites('Petals', 25);
    const rng = new Prando('Petals');
    for (const sprite of sprites) {
      expect(sprite.delay).toBe(rng.next(0, 250));
      expect(sprite.size).toBe(rng.next(2, 3));
      expect(sprite.bottom).toBe(rng.next() * 10);
      expect(sprite.left).toBe(rng.next() * 30);
    }
    expect(sprites.slice(0, 3)).toEqual(scatterSprites('Petals', 3));
  });

  it('preserves spawn scale, the five-second idle family and viewport scaling', () => {
    const sprite = { ...scatterSprites('Petals', 1)[0], born: 0 };
    expect(scatterPosition(sprite, 0, 1, 1000, 4).size).toBe(0);
    const settled = scatterPosition(sprite, 3500, 1, 1000, 4);
    expect(settled.size).toBeCloseTo(sprite.size * 10);
    expect(settled.x).toBeCloseTo(sprite.left * 10);
    expect(settled.y).toBeCloseTo(-sprite.bottom * 10 - sprite.size * 10 - 4);
    expect(scatterPosition(sprite, 7000, 1, 1000, 4)).toEqual(settled);
    expect(scatterPosition(sprite, 3500, 1, 2000, 4).size).toBeCloseTo(settled.size * 2);
  });

  it('plays one complete delayed bump and restores the idle position', () => {
    const sprite = { ...scatterSprites('Petals', 1)[0], born: 0 };
    const idle = scatterPosition(sprite, 1075, 1, 1000, 4);
    expect(scatterPosition({ ...sprite, bump: 1000 }, 1075, 1, 1000, 4).x).toBeCloseTo(idle.x + 10);
    expect(scatterPosition({ ...sprite, bump: 1000 }, 1150, 1, 1000, 4).x).toBeCloseTo(idle.x);
  });

  it('retains disappearing stacks through their full exit animation', () => {
    const sprite = { ...scatterSprites('Petals', 1)[0], born: 0, removed: 1000 };
    const start = scatterPosition(sprite, 1000, 1, 1000, 4);
    const middle = scatterPosition(sprite, 1125, 1, 1000, 4);
    const end = scatterPosition(sprite, 1250, 1, 1000, 4);
    expect(start.size).toBeCloseTo(sprite.size * 10);
    expect(middle.size).toBeGreaterThan(0);
    expect(middle.size).toBeLessThan(start.size);
    expect(middle.finished).toBe(false);
    expect(end.size).toBe(0);
    expect(end.finished).toBe(true);
    expect(scatterPosition(sprite, 1000, 0, 1000, 4).finished).toBe(true);
  });
});
