import { describe, expect, it } from 'vitest';
import { ArenaScatter, SCATTER_RELEASE_SPREAD } from './scatter';
import type { ArenaPoint } from './motion';

function settle(
  scatter: ArenaScatter,
  name: string,
  stacks: number,
  anchor: ArenaPoint,
  owner = '',
  facing = 1,
  start = 0,
) {
  for (let frame = 0; frame < 300; frame++) {
    scatter.sample(name, stacks, start + frame / 60, 155, anchor, undefined, 0, facing, owner);
  }
  return scatter.sample(name, stacks, start + 5, 155, anchor, undefined, 0, facing, owner);
}

describe('arena scatter emitters', () => {
  it('starts tiny inside the cultivator and grows while flying up to its assigned position', () => {
    const scatter = new ArenaScatter();
    const anchor = { x: 465, y: 550 };
    const initial = scatter.sample('Metal Shard', 25, 0, 155, anchor);
    expect(initial.every((sprite) => sprite.x === anchor.x && sprite.y === 550 - 155 * 0.55)).toBe(
      true,
    );
    const rising = scatter.sample('Metal Shard', 25, 0.05, 155, anchor);
    expect(
      rising.every(
        (sprite, index) => sprite.y < initial[index].y && sprite.size > initial[index].size,
      ),
    ).toBe(true);
    const settled = settle(scatter, 'Metal Shard', 25, anchor, '', 1, 0.05);
    for (const [index, sprite] of settled.entries()) {
      expect(initial[index].size).toBeCloseTo(sprite.size * 0.1);
      expect(rising[index].size).toBeLessThan(sprite.size);
      expect(sprite.y + sprite.size / 2).toBeLessThan(anchor.y - 155);
    }
  });

  it('launches added and restored stacks from the current cultivator without restarting existing ones', () => {
    const scatter = new ArenaScatter();
    const anchor = { x: 465, y: 550 };
    const initial = settle(scatter, 'Metal Shard', 4, anchor);
    const added = scatter.sample('Metal Shard', 6, 5, 155, anchor);
    expect(added.slice(0, 4)).toEqual(initial);
    expect(
      added.slice(4).every((sprite) => sprite.x === anchor.x && sprite.y === 550 - 155 * 0.55),
    ).toBe(true);
    settle(scatter, 'Metal Shard', 6, anchor, '', 1, 5);
    scatter.sample('Metal Shard', 4, 10, 155, anchor);
    const movedAnchor = { x: 665, y: 500 };
    const restored = scatter.sample('Metal Shard', 6, 10.05, 155, movedAnchor);
    for (const [index, sprite] of restored.slice(4).entries()) {
      expect(sprite.x).toBe(movedAnchor.x);
      expect(sprite.y).toBe(movedAnchor.y - 155 * 0.55);
      expect(sprite.size).toBe(added[index + 4].size);
    }
  });

  it('restarts a removed buff at its owner without resetting the same buff on another owner', () => {
    const scatter = new ArenaScatter();
    const anchor = { x: 465, y: 550 };
    const enemy = settle(scatter, 'Metal Shard', 4, anchor, 'enemy', -1);
    const player = settle(scatter, 'Metal Shard', 4, anchor, 'player');
    scatter.retain('player', []);
    const restored = scatter.sample('Metal Shard', 4, 5, 155, anchor, undefined, 0, 1, 'player');
    for (const [index, sprite] of restored.entries()) {
      expect(sprite.x).toBe(anchor.x);
      expect(sprite.y).toBe(anchor.y - 155 * 0.55);
      expect(sprite.size).toBeCloseTo(player[index].size * 0.1);
    }
    scatter.retain('enemy', ['Metal Shard']);
    expect(scatter.sample('Metal Shard', 4, 5, 155, anchor, undefined, 0, -1, 'enemy')).toEqual(
      enemy,
    );
  });

  it('chases assigned positions at individual capped speeds and stops on arrival', () => {
    const scatter = new ArenaScatter();
    const initial = settle(scatter, 'Metal Shard', 25, { x: 465, y: 550 });
    let previous = initial;
    for (let i = 1; i <= 600; i++) {
      const moving = scatter.sample('Metal Shard', 25, 5 + i / 60, 155, { x: 865, y: 550 });
      for (const [index, sprite] of moving.entries()) {
        expect(
          Math.hypot(sprite.x - previous[index].x, sprite.y - previous[index].y),
        ).toBeLessThanOrEqual(4.263);
        expect(sprite.x).toBeGreaterThanOrEqual(previous[index].x);
      }
      if (i === 30) {
        const distances = moving.map((sprite, index) => sprite.x - initial[index].x);
        expect(Math.max(...distances) - Math.min(...distances)).toBeGreaterThan(35);
      }
      previous = moving;
    }
    for (const [index, sprite] of previous.entries())
      expect(sprite.x).toBeCloseTo(initial[index].x + 400, 8);
    expect(scatter.sample('Metal Shard', 25, 16, 155, { x: 865, y: 550 })).toEqual(previous);
  });

  it('responds to the current owner position without replaying a short move later', () => {
    const scatter = new ArenaScatter();
    const initial = settle(scatter, 'Razor Blossom', 16, { x: 465, y: 550 });
    const step = scatter.sample('Razor Blossom', 16, 5.05, 155, { x: 665, y: 550 });
    expect(
      step.every(
        (sprite, index) => sprite.x > initial[index].x && sprite.x - initial[index].x < 13,
      ),
    ).toBe(true);
    const returned = scatter.sample('Razor Blossom', 16, 5.1, 155, { x: 465, y: 550 });
    expect(returned).toEqual(initial);
    expect(scatter.sample('Razor Blossom', 16, 6, 155, { x: 465, y: 550 })).toEqual(initial);
  });

  it('keeps matching buffs on opposing entities independent and does not advance twice in one frame', () => {
    const scatter = new ArenaScatter();
    const player = settle(scatter, 'Razor Blossom', 16, { x: 465, y: 550 }, 'player');
    const enemy = settle(scatter, 'Razor Blossom', 16, { x: 1050, y: 490 }, 'enemy', -1);
    expect(enemy[0].x - player[0].x).toBeCloseTo(585);
    const moving = scatter.sample(
      'Razor Blossom',
      16,
      5.05,
      155,
      { x: 665, y: 550 },
      undefined,
      0,
      1,
      'player',
    );
    expect(
      scatter.sample('Razor Blossom', 16, 5.05, 155, { x: 665, y: 550 }, undefined, 0, 1, 'player'),
    ).toEqual(moving);
    expect(
      scatter.sample(
        'Razor Blossom',
        16,
        5.05,
        155,
        { x: 1050, y: 490 },
        undefined,
        0,
        -1,
        'enemy',
      ),
    ).toEqual(enemy);
  });
  it('spreads a dense buff across an area rather than correlated lines', () => {
    const scatter = new ArenaScatter();
    const sprites = settle(scatter, 'Metal Shard', 25, { x: 465, y: 550 });
    const meanX = sprites.reduce((sum, sprite) => sum + sprite.x, 0) / sprites.length;
    const meanY = sprites.reduce((sum, sprite) => sum + sprite.y, 0) / sprites.length;
    const covariance = sprites.reduce(
      (sum, sprite) => sum + (sprite.x - meanX) * (sprite.y - meanY),
      0,
    );
    const varianceX = sprites.reduce((sum, sprite) => sum + (sprite.x - meanX) ** 2, 0);
    const varianceY = sprites.reduce((sum, sprite) => sum + (sprite.y - meanY) ** 2, 0);
    expect(Math.abs(covariance / Math.sqrt(varianceX * varianceY))).toBeLessThan(0.6);
    expect(
      Math.max(...sprites.map((sprite) => sprite.x)) -
        Math.min(...sprites.map((sprite) => sprite.x)),
    ).toBeGreaterThan(250);
    expect(
      Math.max(...sprites.map((sprite) => sprite.y)) -
        Math.min(...sprites.map((sprite) => sprite.y)),
    ).toBeGreaterThan(90);
    expect(sprites.every((sprite) => sprite.y + sprite.size / 2 < 550 - 155)).toBe(true);
  });

  it('projects the overhead cloud into a compact footprint centred at the owner', () => {
    const scatter = new ArenaScatter();
    const sprites = settle(scatter, 'Razor Blossom', 25, { x: 465, y: 550 });
    const depths = sprites.map((sprite) => sprite.groundY);
    expect(depths.reduce((sum, depth) => sum + depth, 0) / depths.length).toBeCloseTo(550);
    expect(Math.max(...depths) - Math.min(...depths)).toBeGreaterThan(15);
    expect(Math.max(...depths) - Math.min(...depths)).toBeLessThan(40);
  });

  it('keeps seeded launch positions stable across stack changes and staggers native attack bumps', () => {
    const scatter = new ArenaScatter();
    settle(scatter, 'Razor Blossom', 25, { x: 600, y: 550 });
    const sample = (stacks: number, age?: number) =>
      scatter.sample('Razor Blossom', stacks, 5, 155, { x: 600, y: 550 }, age);
    const idle = sample(25);
    const age = 0.1;
    const firing = sample(25, age);
    expect(new Set(firing.map((sprite) => sprite.delay)).size).toBe(25);
    expect(
      firing.every((sprite) => sprite.delay >= 0 && sprite.delay <= SCATTER_RELEASE_SPREAD),
    ).toBe(true);
    expect(idle.slice(0, 4)).toEqual(sample(4));
    expect(firing.some((sprite, index) => sprite.x !== idle[index].x)).toBe(true);
    expect(
      firing
        .filter((sprite) => sprite.delay > age)
        .every((sprite) => sprite.x === idle.find((other) => other.delay === sprite.delay)?.x),
    ).toBe(true);
  });

  it('recoils and flashes each sprite at projectile emission, with independent launch times', () => {
    const scatter = new ArenaScatter();
    const idle = settle(scatter, 'Razor Blossom', 25, { x: 600, y: 550 });
    const before = scatter.sample('Razor Blossom', 25, 5, 155, { x: 600, y: 550 }, 0.08, 0.12);
    expect(before.every((sprite) => sprite.flash === 0)).toBe(true);
    const shooting = scatter.sample('Razor Blossom', 25, 5, 155, { x: 600, y: 550 }, 0.25, 0.12);
    expect(shooting.some((sprite) => sprite.flash > 0 && sprite.rotation !== 0)).toBe(true);
    for (const [i, sprite] of shooting.entries()) {
      if (sprite.delay + 0.12 > 0.25) expect(sprite).toEqual(idle[i]);
    }
    expect(
      scatter
        .sample('Razor Blossom', 25, 5, 155, { x: 600, y: 550 }, 1, 0.12)
        .every((sprite) => sprite.flash === 0),
    ).toBe(true);
  });
});
