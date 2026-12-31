import { describe, expect, it } from 'vitest';
import { bladeGateAction } from '../../../data/vfx/actions/blade-gate';
import { gateOfAThousandBlades } from '../../../data/techniques/weapon/manual/5/gateOfAThousandBlades';
import { createActionChoreography } from './choreographyMotion';
import { bladeGatePose } from './bladeGate';
import { selectTechniqueVfx } from './techniqueVfx';

const c = createActionChoreography(bladeGateAction, 0.5, 123);
const cast = { id: 1, x: 100, y: 200, tx: 500, ty: 200, targetSize: 40 };

describe('blade gate choreography', () => {
  it('selects its dedicated sequence', () => {
    const selected = selectTechniqueVfx({ technique: gateOfAThousandBlades, attack: true });
    expect(selected).toHaveLength(1);
    expect(selected[0].choreography.sequence?.kind).toBe('blade-gate');
  });

  it.each([1, -1])('tracks from before to beyond the target in direction %i', (direction) => {
    const mirrored = { ...cast, x: cast.tx - direction * 400 };
    const positions = Array.from({ length: c.count }, (_, i) => bladeGatePose(c, mirrored, 1.3, i));
    expect((positions[0].x - cast.tx) * direction).toBeLessThan(0);
    expect((positions.at(-1)!.x - cast.tx) * direction).toBeGreaterThan(0);
    for (let i = 1; i < positions.length; i++)
      expect((positions[i].x - positions[i - 1].x) * direction).toBeGreaterThan(0);
  });

  it('holds each impact position for one second before dissolving completely', () => {
    for (let i = 0; i < c.count; i++) {
      const probe = bladeGatePose(c, cast, 0, i);
      const contact = -probe.landedAge;
      const landed = bladeGatePose(c, cast, contact, i);
      const held = bladeGatePose(c, cast, contact + 0.99, i);
      expect(held.x).toBeCloseTo(landed.x);
      expect(held.y).toBeCloseTo(landed.y);
      expect(held.alpha).toBe(1);
      expect(bladeGatePose(c, cast, contact + 1.15, i).alpha).toBeGreaterThan(0);
      expect(bladeGatePose(c, cast, contact + 1.15, i).alpha).toBeLessThan(1);
      expect(bladeGatePose(c, cast, contact + 1.36, i).alpha).toBe(0);
      expect(contact + 1.35).toBeLessThanOrEqual(c.duration);
    }
  });
});
