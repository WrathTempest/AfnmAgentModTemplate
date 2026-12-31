import { describe, expect, it, vi } from 'vitest';
import { fragmentCannonAction } from '../../../data/vfx/signatures/fragmentCannon';
import { forgeShardCannon } from '../../../data/techniques/weapon/4/forgeShardCannon';
import { buffVisualTechnique } from '../../../combat/presentationVfx';
import { createActionChoreography } from './choreographyMotion';
import { selectTechniqueVfx } from './techniqueVfx';
import * as choreographyArt from './choreographyArt';
import { drawFragmentCannon, fragmentCannonShot } from './fragmentCannon';
const c = createActionChoreography(fragmentCannonAction, 0.5, 123);
const cast = { id: 1, x: 100, y: 200, tx: 500, ty: 200 };
describe('Fragment Cannon barrage', () => {
  it('uses the barrage for the buff attack rather than the forging technique', () => {
    const effect = forgeShardCannon.effects.find(
      (entry) => entry.kind === 'buffSelf' && !entry.hideBuff,
    );
    if (effect?.kind !== 'buffSelf') throw new Error('Missing cannon');
    const technique = buffVisualTechnique(effect.buff, effect.buff.afterTechniqueEffects ?? [], {
      stance: { name: '', techniques: [] },
    });
    expect(selectTechniqueVfx({ technique, attack: true })[0].choreography.sequence?.kind).toBe(
      'fragment-cannon',
    );
  });
  it.each([1, -1])('staggers a narrow stream toward the target in direction %i', (direction) => {
    const target = { ...cast, tx: cast.x + 400 * direction };
    const shots = Array.from({ length: c.count }, (_, i) => fragmentCannonShot(c, target, 0, i));
    for (let i = 1; i < shots.length; i++)
      expect(shots[i].launch).toBeGreaterThan(shots[i - 1].launch);
    for (let i = 0; i < shots.length; i++) {
      const mid = fragmentCannonShot(c, target, shots[i].launch + shots[i].flight / 2, i);
      expect((mid.x - mid.start.x) * direction).toBeGreaterThan(0);
      expect(mid.angle).toBeCloseTo(Math.atan2(mid.end.y - mid.start.y, mid.end.x - mid.start.x));
      expect(Math.abs(mid.end.y - target.ty)).toBeLessThanOrEqual(c.width);
    }
    const last = shots[shots.length - 1];
    expect(last.launch + last.flight).toBeCloseTo(c.charge + c.travel);
    expect(last.launch - shots[0].launch).toBeGreaterThan(0.8);
  });
});

it.each([1, -1])('alternates two muzzle origins in direction %i', (direction) => {
  const target = {
    ...cast,
    tx: cast.x + 400 * direction,
    cannonMuzzles: { forward: 26, side: 8, spacing: 3 },
  };
  const first = fragmentCannonShot(c, target, 0, 0);
  const second = fragmentCannonShot(c, target, 0, 1);
  expect(first.start.x).toBeCloseTo(cast.x + 26 * direction);
  expect(first.start.y).toBeCloseTo(cast.y + 5 * direction);
  expect(second.start.y).toBeCloseTo(cast.y + 11 * direction);
  expect(second.launch).toBeGreaterThan(first.launch);
});

it('keeps twin-cannon darts small without changing the firing cadence', () => {
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const draw = vi.spyOn(choreographyArt, 'drawChoreographyMaterial').mockImplementation(() => {});
  try {
    const ctx = new Context();
    drawFragmentCannon(ctx, c, cast, c.charge + 0.08, true);
    const original = draw.mock.calls.filter((call) => call[1] === c.material);
    draw.mockClear();
    drawFragmentCannon(
      ctx,
      c,
      { ...cast, cannonMuzzles: { forward: 26, side: 8, spacing: 3 } },
      c.charge + 0.08,
      true,
    );
    const darts = draw.mock.calls.filter((call) => call[1] === c.material);
    expect(darts.length).toBeGreaterThan(0);
    expect(darts).toHaveLength(original.length);
    for (const [index, dart] of darts.entries())
      expect(dart[5]).toBeCloseTo(original[index][5] * 0.25);
  } finally {
    draw.mockRestore();
  }
});
