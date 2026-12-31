import { describe, expect, it } from 'vitest';
import { CelestialBody, placeCelestialBody, type CelestialBodyTarget } from './celestialBody';

const ready = () => true;
const sun: CelestialBodyTarget = { image: 'sun', size: 267.8 };
const moon: CelestialBodyTarget = { image: 'moon', size: 520 };

function settled() {
  const body = new CelestialBody();
  body.update(sun, 0, ready);
  body.update(sun, 0.5, ready);
  return body;
}

describe('celestial body animation', () => {
  it('keeps growing with a new target on every frame, then reaches the final size', () => {
    const body = settled();
    let previous = sun.size;
    for (let frame = 1; frame <= 100; frame++) {
      const size = 260 * (1 + frame * 0.03);
      body.update({ image: 'sun', size }, 1 / 60, ready);
      const displayed = body.samples()[0].size;
      if (frame > 2) expect(displayed).toBeGreaterThan(previous);
      expect(displayed).toBeLessThanOrEqual(size);
      previous = displayed;
    }
    expect(previous).toBeGreaterThan(800);
    for (let frame = 0; frame < 31; frame++)
      body.update({ image: 'sun', size: 1040 }, 1 / 60, ready);
    expect(body.samples()[0].size).toBe(1040);
    expect(body.transitioning).toBe(false);
  });

  it('interpolates a single stack linearly and reverses from its current size', () => {
    const body = settled();
    const next = { image: 'sun', size: 275.6 };
    body.update(next, 0, ready);
    body.update(next, 0.25, ready);
    expect(body.samples()[0].size).toBeCloseTo(271.7);
    body.update(sun, 0, ready);
    expect(body.samples()[0].size).toBeCloseTo(271.7);
    body.update(sun, 0.25, ready);
    expect(body.samples()[0].size).toBeCloseTo(269.75);
    body.update(sun, 0.25, ready);
    expect(body.samples()[0].size).toBe(sun.size);
  });

  it('shares growth across all images while retargeting rotation without a jump', () => {
    const body = settled();
    body.update(moon, 0, ready);
    body.update(moon, 0.25, ready);
    const halfway = body.samples();
    expect(halfway.map((sample) => sample.size)).toEqual([393.9, 393.9]);
    expect(halfway.map((sample) => sample.opacity)).toEqual([0.5, 0.5]);
    body.update(sun, 0, ready);
    expect(body.samples()).toEqual(halfway);
    body.update(sun, 0.25, ready);
    expect(body.samples()[0].opacity).toBe(0.75);
    body.update(sun, 0.25, ready);
    expect(body.samples()).toEqual([{ ...sun, angle: 0, opacity: 1 }]);
  });

  it('keeps growth running while replacement artwork loads', () => {
    const body = settled();
    body.update(moon, 0, () => false);
    body.update(moon, 0.25, () => false);
    expect(body.samples()[0]).toMatchObject({ image: 'sun', size: 393.9, opacity: 1 });
    body.update(moon, 0.25, ready);
    expect(body.samples().map((sample) => sample.size)).toEqual([520, 520]);
  });

  it('returns one immutable frame for all drawing and effect reads', () => {
    const body = settled();
    body.update(moon, 0, ready);
    body.update(moon, 0.1, ready);
    const frame = body.samples();
    for (let read = 0; read < 100; read++) expect(body.samples()).toBe(frame);
    body.update(moon, 0.1, ready);
    expect(body.samples()).not.toBe(frame);
    expect(frame[0].opacity).toBe(0.8);
  });

  it('removes a disappearing body and allows it to return during its fade', () => {
    const body = settled();
    body.update(undefined, 0, ready);
    body.update(undefined, 0.25, ready);
    body.update(sun, 0, ready);
    expect(body.samples()[0].opacity).toBe(0.5);
    body.update(sun, 0.5, ready);
    expect(body.samples()[0].opacity).toBe(1);
    body.update(undefined, 0, ready);
    body.update(undefined, 0.5, ready);
    expect(body.samples()).toEqual([]);
    expect(body.transitioning).toBe(false);
  });

  it('keeps the bottom anchor fixed as the displayed size changes', () => {
    const actor = { side: 'player', kind: 'root', slot: 0 } as const;
    for (const size of [267.8, 520, 1040]) {
      const placement = placeCelestialBody(
        actor,
        { image: 'sun', size, angle: 0, opacity: 1 },
        0,
        1,
        false,
      );
      expect(placement.y + placement.size / 2).toBe(175);
    }
  });
});
