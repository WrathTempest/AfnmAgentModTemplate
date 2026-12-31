import { describe, expect, it } from 'vitest';
import {
  lootGroundPosition,
  lootFlightGeometry,
  LOOT_SPRITE_SIZE,
  LOOT_QI_SIZE,
} from './lootBurstMotion';

describe('combat ground loot', () => {
  it('anchors drops at the feet even when a boss portrait extends far above the screen', () => {
    const normal = { left: 700, width: 120, top: 360, bottom: 500 };
    const boss = { left: 400, width: 720, top: -400, bottom: 500 };
    const fallback = { x: 1, y: 2 };
    expect(lootGroundPosition(normal, fallback)).toEqual({ x: 760, y: 500 });
    expect(lootGroundPosition(boss, fallback)).toEqual({ x: 760, y: 500 });
    expect(lootGroundPosition(undefined, fallback)).toEqual(fallback);
  });

  it('lands loot in a small patch around the death position instead of across the battlefield', () => {
    const ground = { x: 760, y: 500 };
    for (const sample of [0, 0.25, 0.5, 0.75, 0.999])
      for (let i = 0; i < 12; i++) {
        const { land, control } = lootFlightGeometry(ground, i, 12, 1, () => sample);
        expect(Math.abs(land.x - ground.x)).toBeLessThanOrEqual(42);
        expect(Math.abs(land.y - ground.y)).toBeLessThanOrEqual(6);
        expect(control.y).toBeLessThan(ground.y);
        expect(ground.y - control.y).toBeLessThanOrEqual(46);
      }
    expect(LOOT_SPRITE_SIZE).toBeLessThanOrEqual(24);
    expect(LOOT_QI_SIZE).toBeLessThanOrEqual(8);
  });

  it('scales the icons and ground scatter together with the battlefield zoom', () => {
    const ground = { x: 760, y: 500 };
    const a = lootFlightGeometry(ground, 1, 7, 0.75, () => 0.7);
    const b = lootFlightGeometry(ground, 1, 7, 1.5, () => 0.7);
    expect(b.land.x - ground.x).toBeCloseTo((a.land.x - ground.x) * 2);
    expect(b.land.y - ground.y).toBeCloseTo((a.land.y - ground.y) * 2);
    expect(b.control.y - ground.y).toBeCloseTo((a.control.y - ground.y) * 2);
  });
});
