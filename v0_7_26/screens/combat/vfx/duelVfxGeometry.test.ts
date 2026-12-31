// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { duelVfxGeometry } from './duelVfxGeometry';

describe('duel VFX geometry', () => {
  it('varies each cast within the target torso, with stable endpoints and ground height', () => {
    const source = new DOMRect(100, 300, 16, 16);
    for (const size of [40, 320, 600]) {
      const target = new DOMRect(600, 100, size, size);
      const baseline = duelVfxGeometry(source, target);
      const points = new Set<string>();
      for (let seed = 0; seed < 100; seed++) {
        const geometry = duelVfxGeometry(source, target, seed);
        expect(duelVfxGeometry(source, target, seed)).toEqual(geometry);
        expect(geometry.origin).toEqual(baseline.origin);
        expect(geometry.scale).toBe(baseline.scale);
        expect(Math.abs(geometry.destination.x - baseline.destination.x)).toBeLessThanOrEqual(
          size * 0.09,
        );
        expect(Math.abs(geometry.destination.y - baseline.destination.y)).toBeLessThanOrEqual(
          size * 0.07,
        );
        expect(geometry.destination.y + geometry.targetSize * geometry.scale).toBeCloseTo(
          target.top + size * 0.9,
        );
        points.add(JSON.stringify(geometry.destination));
      }
      expect(points.size).toBe(100);
    }
  });

  it('keeps a small summon small regardless of its opponent size', () => {
    const summon = new DOMRect(100, 300, 40, 40);
    const normal = duelVfxGeometry(summon, new DOMRect(600, 100, 320, 320));
    const giant = duelVfxGeometry(summon, new DOMRect(600, 0, 600, 600));
    expect(normal.scale).toBe(giant.scale);
    expect(normal.scale).toBeLessThan(duelVfxGeometry(new DOMRect(0, 0, 320, 320), summon).scale);
  });

  it('keeps ground effects at each participant’s feet when their sizes differ', () => {
    const source = new DOMRect(100, 300, 40, 40);
    const target = new DOMRect(600, 100, 320, 320);
    const geometry = duelVfxGeometry(source, target);
    expect(geometry.origin.y + geometry.sourceSize * geometry.scale).toBeCloseTo(
      source.top + source.height * 0.9,
    );
    expect(geometry.destination.y + geometry.targetSize * geometry.scale).toBeCloseTo(
      target.top + target.height * 0.9,
    );
  });
  it('keeps projectiles readable when a tiny summon attacks a full-size opponent', () => {
    const target = new DOMRect(600, 100, 320, 320);
    const disciple = duelVfxGeometry(new DOMRect(100, 100, 320, 320), target);
    const summon = duelVfxGeometry(new DOMRect(100, 300, 16, 16), target);
    const petalWidth = 18;
    expect(summon.scale * summon.projectileScale * petalWidth).toBeCloseTo(
      disciple.scale * disciple.projectileScale * petalWidth,
    );
    expect(summon.scale * petalWidth).toBeLessThan(2);
    expect(summon.scale * summon.projectileScale * petalWidth).toBeGreaterThan(30);
    // Flight readability must not inflate the summon’s local impact or support scale.
    expect(summon.scale).toBeLessThan(disciple.scale);
  });
});
