import { describe, expect, it } from 'vitest';
import { calamityRainVfx } from '../../../data/vfx/signatures/calamity';
import { createActionChoreography } from './choreographyMotion';
import { projectileMovement, projectilePoint } from './projectileMotion';

describe('zero-spread projectiles', () => {
  it('flies directly between an elevated emitter and its target for every seed', () => {
    const action = calamityRainVfx.attack[0];
    if (!action.material) throw new Error('A water bullet needs projectile artwork');
    const movement = projectileMovement(action.material);
    const source = { x: 40, y: 20 };
    const target = { x: 340, y: 170 };
    for (const seed of [1, 23, 123, 999]) {
      const choreography = createActionChoreography(action, 0.6, seed);
      for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
        const point = projectilePoint(movement, choreography, source, target, progress, 0, 1);
        // Acceleration changes distance travelled, never the straight firing line.
        expect((point.x - source.x) / 300).toBeCloseTo((point.y - source.y) / 150);
        if (progress === 0) expect(point).toEqual(source);
        if (progress === 1) expect(point).toEqual(target);
      }
    }
  });
});
