import { describe, expect, it } from 'vitest';
import { signatureContactFrame, signatureFlight } from './signatureMotion';
import { projectilePoint } from './projectileMotion';
import { createActionChoreography } from './choreographyMotion';
import { arsenalVfx } from '../../../data/vfx/signatures/arsenal';
import { swordFlight } from '../../../data/vfx/materials/sword-flight';
import { projectileMovement } from './projectileMotion';

describe('signature force and exposure', () => {
  it('reserves most travel for the final part of a release and still lands exactly on contact', () => {
    const punch = { launchPower: 3.8, recoil: 1 };
    expect(signatureFlight(0, punch)).toBe(0);
    expect(signatureFlight(1, punch)).toBe(1);
    expect(signatureFlight(0.5, punch)).toBeLessThan(0.1);
    expect(signatureFlight(1, punch) - signatureFlight(0.75, punch)).toBeGreaterThan(0.6);
    expect(signatureFlight(-1, punch)).toBe(0);
    expect(signatureFlight(2, punch)).toBe(1);
  });

  it('cuts directly to its peak then uses different breakup frames, with no idle loop', () => {
    expect([0, 0.03, 0.1, 0.2, 0.27, 0.36].map(signatureContactFrame)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(signatureContactFrame(-0.01)).toBeUndefined();
    expect(signatureContactFrame(0.42)).toBeUndefined();
  });

  it('blends neighbouring poses continuously while holding the painted peak', () => {
    expect(signatureContactFrame(0.0125)).toBeCloseTo(0.5);
    expect(signatureContactFrame(0.05)).toBe(1);
    const transition = signatureContactFrame(0.078);
    expect(transition).toBeGreaterThan(1);
    expect(transition).toBeLessThan(2);
    for (const boundary of [0.025, 0.09, 0.16, 0.24, 0.33]) {
      const before = signatureContactFrame(boundary - 0.00001);
      const after = signatureContactFrame(boundary + 0.00001);
      if (before === undefined || after === undefined) throw new Error('Missing transition');
      expect(after - before).toBeLessThan(0.001);
    }
  });

  it('keeps an arsenal blade moving continuously rather than parking it in a convergence ring', () => {
    const c = createActionChoreography(arsenalVfx.attack[0], 0.5, 123);
    const start = { x: 0, y: 0 },
      end = { x: 500, y: 0 };
    const sample = (p: number) =>
      projectilePoint(projectileMovement(swordFlight), c, start, end, p, 0, 1);
    const xs = [0, 0.2, 0.4, 0.6, 0.7, 0.8, 0.9, 1].map((p) => sample(p).x);
    for (let index = 1; index < xs.length; index++)
      expect(xs[index]).toBeGreaterThan(xs[index - 1]);
    expect(sample(1)).toEqual(end);
    expect(xs[3]).toBeLessThan(500 * 0.25);
  });
});
