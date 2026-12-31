import { describe, expect, it } from 'vitest';
import { battleActionLights } from './actionLights';
import type { TechniqueVfxSelection } from '../screens/combat/vfx/techniqueVfx';
import type { VfxAction, VfxCast, VfxSprite } from '../types/vfx';
import { createActionChoreography } from '../screens/combat/vfx/choreographyMotion';
import { gatheringSquallVfx } from '../data/vfx/actions/gathering-squall';
import { whiteHeavenRayVfx } from '../data/vfx/actions/white-heaven-ray';
import { fusionCelestialCloudBeamVfx } from '../data/vfx/actions/fusion-celestial-cloud-beam';
import { frostVfx } from '../data/vfx/techniques/frost';
import { blossomVfx } from '../data/vfx/techniques/blossom';
import { windborneChargeVfx } from '../data/vfx/actions/windborne-charge';
import { physicalStrikeVfx } from '../data/vfx/actions/physical-strike';

const sprite: VfxSprite = {
  name: 'Light fixture',
  image: '',
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
};
const cast: VfxCast = { id: 1, x: 400, y: 500, tx: 900, ty: 550, recipient: 'other' };
function selection(overrides: Partial<VfxAction> = {}, support = false): TechniqueVfxSelection {
  const action: VfxAction = {
    name: 'Light fixture',
    lighting: { colour: '#78caff' },
    delivery: 'impact',
    impact: sprite,
    charge: 0.1,
    travel: 0.4,
    hold: 0.3,
    duration: 1,
    width: 10,
    count: 1,
    size: 100,
    ...overrides,
  };
  return {
    action,
    choreography: createActionChoreography(action, 0.5, 10),
    definition: {
      name: 'cloud',
      mappings: [{ type: 'cloud' }],
      attack: [action],
      support: [action],
    },
    strength: 0.5,
    share: 1,
    support,
  };
}

describe('battle action lighting', () => {
  it('lights explicitly luminous lightning and celestial beams', () => {
    for (const action of [gatheringSquallVfx, whiteHeavenRayVfx, fusionCelestialCloudBeamVfx]) {
      const effect = selection(action);
      const contact = effect.choreography.charge + effect.choreography.travel;
      expect(battleActionLights(effect, cast, contact + 0.01).length).toBeGreaterThan(0);
    }
  });

  it('keeps ice, blossom, wind, and physical effects dark throughout their lifetime', () => {
    const actions = [
      ...frostVfx.attack,
      ...frostVfx.support,
      ...blossomVfx.attack,
      ...blossomVfx.support,
      windborneChargeVfx,
      physicalStrikeVfx,
    ];
    for (const action of actions) {
      const effect = selection({ ...action, lighting: action.lighting });
      for (const progress of [0, 0.1, 0.4, 0.8, 0.99])
        expect(
          battleActionLights(effect, cast, progress * effect.choreography.duration),
          action.name,
        ).toEqual([]);
    }
    expect(
      battleActionLights(selection({ delivery: 'beam', lighting: undefined }), cast, 0.6),
    ).toEqual([]);
  });

  it('scales beam spill with its thickness and impact light with its own artwork size', () => {
    const thin = selection({ delivery: 'beam', width: 6, impactSize: 30 });
    const wide = selection({ delivery: 'beam', width: 24, impactSize: 120 });
    const smallBeam = battleActionLights(thin, cast, 0.3)[0];
    const bigBeam = battleActionLights(wide, cast, 0.3)[0];
    expect(bigBeam.radius).toBeGreaterThan(smallBeam.radius);
    expect(bigBeam.power).toBeGreaterThan(smallBeam.power);
    const smallImpact = battleActionLights(thin, cast, 0.5).at(-1);
    const bigImpact = battleActionLights(wide, cast, 0.5).at(-1);
    expect(bigImpact?.radius).toBeGreaterThan(smallImpact?.radius ?? Infinity);
    expect(bigImpact?.power).toBeGreaterThan(smallImpact?.power ?? Infinity);
  });

  it('uses resolved hit strength for impact flashes without changing light during travel', () => {
    const effect = selection({ delivery: 'beam', width: 8, impactSize: 45 });
    const weak = battleActionLights(effect, cast, 0.5, 0.25).at(-1);
    const strong = battleActionLights(effect, cast, 0.5, 4).at(-1);
    expect(strong?.radius).toBeGreaterThan(weak?.radius ?? Infinity);
    expect(strong?.power).toBeGreaterThan(weak?.power ?? Infinity);
    expect(battleActionLights(effect, cast, 0.3, 0.25)).toEqual(
      battleActionLights(effect, cast, 0.3, 4),
    );
  });

  it('waits for contact, fades with the impact, and expires on the action clock', () => {
    const effect = selection();
    expect(battleActionLights(effect, cast, -0.1)).toEqual([]);
    expect(battleActionLights(effect, cast, 0.49)).toEqual([]);
    const peak = battleActionLights(effect, cast, 0.5)[0];
    const tail = battleActionLights(effect, cast, 0.7)[0];
    expect(peak).toMatchObject({ x: cast.tx, y: cast.ty + 50, height: 50 });
    expect(tail.power).toBeLessThan(peak.power);
    expect(battleActionLights(effect, cast, 1)).toEqual([]);
  });

  it('keeps lightning connections dark until the visible bolt occurs', () => {
    const effect = selection({
      delivery: 'lightning-bolt',
      lightning: {
        jitter: 8,
        segmentLength: 20,
        branches: 0,
        branchLength: 0,
        duration: 0.2,
        glowColour: '#78caff',
      },
    });
    expect(battleActionLights(effect, cast, 0.49)).toEqual([]);
    const lights = battleActionLights(effect, cast, 0.52);
    expect(lights.length).toBeGreaterThan(1);
    expect(lights[0].colour).toEqual([120 / 255, 202 / 255, 1]);
    expect(battleActionLights(effect, cast, 0.96)).toEqual([]);
  });

  it('moves lobbed lights above the ground and remains deterministic while paused', () => {
    const effect = selection({ delivery: 'rain', material: sprite });
    const before = battleActionLights(effect, cast, 0.2);
    const after = battleActionLights(effect, cast, 0.4);
    expect(before[0].x).toBeGreaterThan(cast.x);
    expect(after[0].x).toBeGreaterThan(before[0].x);
    expect(after[0].height).toBeGreaterThan(50);
    expect(battleActionLights(effect, cast, 0.4)).toEqual(after);
  });

  it('places support light on the recipient and respects the selected layer share', () => {
    const effect = selection({ delivery: 'support' }, true);
    const self = { ...cast, x: cast.tx, y: cast.ty, recipient: 'self' } satisfies VfxCast;
    const full = battleActionLights(effect, self, 0.15)[0];
    const shared = battleActionLights({ ...effect, share: 0.5 }, self, 0.15)[0];
    expect(full).toMatchObject({ x: cast.tx, y: cast.ty + 50 });
    expect(shared.power).toBeCloseTo(full.power / 2);
    expect(battleActionLights(effect, self, 0.05)).toEqual([]);
  });
});
