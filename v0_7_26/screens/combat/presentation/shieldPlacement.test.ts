import { describe, expect, it } from 'vitest';
import { shieldBuffPlacement } from './shieldPlacement';

describe('interposed shield placement', () => {
  const size = { width: 100, height: 150 };

  it.each([
    { owner: { x: 450, y: 550 }, opponent: { x: 1050, y: 490 }, facing: 1 },
    { owner: { x: 1050, y: 490 }, opponent: { x: 450, y: 550 }, facing: -1 },
    { owner: { x: 600, y: 600 }, opponent: { x: 610, y: 500 }, facing: 1 },
  ])('interposes between $owner and $opponent', ({ owner, opponent, facing }) => {
    const shield = shieldBuffPlacement(owner, opponent, size, facing);
    const dx = opponent.x - owner.x,
      dy = opponent.y - owner.y;
    const sx = shield.x - owner.x,
      sy = shield.groundY - owner.y;
    expect(Math.abs(sx * dy - sy * dx)).toBeLessThan(1e-7);
    expect(sx * dx + sy * dy).toBeGreaterThan(0);
    expect(Math.hypot(sx, sy)).toBeLessThan(Math.hypot(dx, dy) / 2);
  });

  it('follows owner movement immediately and turns when the opponent crosses sides', () => {
    const enemy = { x: 1000, y: 500 };
    const before = shieldBuffPlacement({ x: 450, y: 500 }, enemy, size, 1);
    const after = shieldBuffPlacement({ x: 600, y: 500 }, enemy, size, 1);
    expect(after.x - before.x).toBe(150);
    const turned = shieldBuffPlacement({ x: 600, y: 500 }, { x: 300, y: 500 }, size, 1);
    expect(turned.x).toBeLessThan(600);
  });

  it('stays between combatants at melee distance without crossing the target', () => {
    const shield = shieldBuffPlacement({ x: 500, y: 500 }, { x: 510, y: 500 }, size, 1);
    expect(shield.x).toBeGreaterThan(500);
    expect(shield.x).toBeLessThan(505);
  });

  it('uses projected depth for occlusion and remains finite with no opponent or coincident feet', () => {
    const owner = { x: 500, y: 500 };
    expect(shieldBuffPlacement(owner, { x: 600, y: 450 }, size, 1).front).toBe(false);
    expect(shieldBuffPlacement(owner, { x: 600, y: 550 }, size, 1).front).toBe(true);
    for (const opponent of [undefined, owner]) {
      const shield = shieldBuffPlacement(owner, opponent, size, -1);
      expect(Number.isFinite(shield.x) && Number.isFinite(shield.y)).toBe(true);
    }
  });
});
