import { describe, expect, it } from 'vitest';
import { bladeAimAngle, dancingWeaponPose } from './dancingWeaponMotion';

describe('dancing weapon swipe', () => {
  it.each([1, -1])(
    'crosses the target at contact and returns to its slot facing %i',
    (direction) => {
      const home = { x: direction * -150, y: 80 };
      const target = { x: direction * 150, y: 120 };
      expect(dancingWeaponPose(home, target, 0, 0.4, 0.8)).toEqual({
        ...home,
        angle: 0,
        travel: 0,
      });
      const windup = dancingWeaponPose(home, target, 0.2, 0.4, 0.8);
      expect((windup.x - home.x) * direction).toBeLessThan(0);
      const approaching = dancingWeaponPose(home, target, 0.35, 0.4, 0.8);
      expect(Math.abs(approaching.x - target.x)).toBeLessThan(Math.abs(home.x - target.x));
      const contact = dancingWeaponPose(home, target, 0.4, 0.4, 0.8);
      const facing = Math.atan2(target.y - home.y, target.x - home.x);
      expect(contact.x + Math.cos(facing) * 32).toBeCloseTo(target.x);
      expect(contact.y + Math.sin(facing) * 32).toBeCloseTo(target.y);
      const before = dancingWeaponPose(home, target, 0.34, 0.4, 0.8);
      const after = dancingWeaponPose(home, target, 0.52, 0.4, 0.8);
      expect((after.angle - before.angle) * direction).toBeGreaterThan(0);
      expect(Math.abs(after.angle - before.angle)).toBeGreaterThan(1);
      expect((after.y - before.y) * direction).toBeGreaterThan(0);
      expect(dancingWeaponPose(home, target, 0.8, 0.4, 0.8)).toEqual({
        ...home,
        angle: 0,
        travel: 0,
      });
    },
  );

  it('moves continuously through the cut and unwinds smoothly on return', () => {
    const home = { x: 100, y: 90 };
    const target = { x: 600, y: 120 };
    let previous = dancingWeaponPose(home, target, 0, 0.4, 0.8);
    for (let step = 1; step <= 800; step++) {
      const pose = dancingWeaponPose(home, target, step / 1000, 0.4, 0.8);
      expect(Math.hypot(pose.x - previous.x, pose.y - previous.y)).toBeLessThan(22);
      expect(Math.abs(pose.angle - previous.angle)).toBeLessThan(0.06);
      previous = pose;
    }
  });

  it('accelerates into the hit and holds the contact pose before recovering', () => {
    const home = { x: 0, y: 0 };
    const target = { x: 500, y: 0 };
    const pose = (time: number) => dancingWeaponPose(home, target, time, 0.4, 1.8);
    const earlyTravel = pose(0.23).x - pose(0.22).x;
    const lateTravel = pose(0.32).x - pose(0.31).x;
    expect(lateTravel).toBeGreaterThan(earlyTravel * 5);
    expect(pose(0.42)).toEqual(pose(0.4));
    expect(pose(0.46)).toEqual(pose(0.4));
    expect(pose(0.8)).toEqual({ ...home, angle: 0, travel: 0 });
  });

  it('returns stacked weapons to their distinct original slots', () => {
    const target = { x: 300, y: 100 };
    for (const home of [
      { x: 10, y: 20 },
      { x: 20, y: 70 },
      { x: 50, y: 30 },
    ]) {
      expect(dancingWeaponPose(home, target, 1, 0.5, 1)).toEqual({
        ...home,
        angle: 0,
        travel: 0,
      });
    }
  });

  it('returns to the aimed overhead pose and tracks travel for the floor shadow', () => {
    const home = { x: 100, y: 65 };
    const target = { x: 500, y: 180 };
    const restAngle = bladeAimAngle(home, target);
    const pose = (time: number) =>
      dancingWeaponPose(home, target, time, 0.4, 0.8, undefined, 32, restAngle);
    expect(pose(0)).toEqual({ ...home, angle: restAngle, travel: 0 });
    expect(pose(0.15).travel).toBe(0);
    expect(pose(0.3).travel).toBeGreaterThan(0);
    expect(pose(0.3).travel).toBeLessThan(1);
    expect(pose(0.4).travel).toBe(1);
    expect(pose(0.58).travel).toBeGreaterThan(0);
    expect(pose(0.58).travel).toBeLessThan(1);
    expect(pose(0.8)).toEqual(pose(0));
  });
});
