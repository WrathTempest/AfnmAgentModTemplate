import { beforeEach, describe, expect, it, vi } from 'vitest';
import { drawAnnihilation } from './annihilation';
import { annihilationVfx } from '../../../data/vfx/signatures/annihilation';
import { drawSignatureImpact } from './signatureImpact';
import { createActionChoreography } from './choreographyMotion';
import { ActionSpriteCommands } from './actionSpriteRenderer';
import { drawChoreographyMaterial } from './choreographyArt';
import { tigerClawVfx } from '../../../data/vfx/signatures/tiger-claw';
import { calamityBurstVfx } from '../../../data/vfx/signatures/calamity';

vi.mock('./choreographyArt', () => ({ drawChoreographyMaterial: vi.fn() }));
beforeEach(() => vi.clearAllMocks());

describe('animated signature contacts', () => {
  it('holds the calamity peak before a lingering breakup and keeps the release alive through it', () => {
    const c = createActionChoreography(calamityBurstVfx.attack[0], 0.6, 1);
    const contact = c.charge + c.travel;
    const ctx = new ActionSpriteCommands();
    const cast = { id: 1, x: 0, y: 0, tx: 500, ty: 20 };
    for (const time of [0.12, 0.2, 0.8, 1.4, 1.56])
      drawSignatureImpact(ctx, c, cast, contact + time);
    const calls = vi.mocked(drawChoreographyMaterial).mock.calls;
    expect(calls).toHaveLength(4);
    expect(calls[0][2]).toBe(1);
    expect(calls[1][2]).toBe(1);
    expect(calls[2][2]).toBeGreaterThanOrEqual(3);
    expect(calls[3][8]).toBeGreaterThan(0);
    expect(calls[3][8]).toBeLessThan(1);
    expect(c.duration).toBeGreaterThanOrEqual(contact + 1.55);
  });
  it('keeps the floor clear during flight and starts recoil and dust on the same contact', () => {
    const c = createActionChoreography(annihilationVfx.attack[0], 1, 1);
    const ctx = new ActionSpriteCommands();
    const cast = { id: 1, x: 80, y: 12, tx: -100, ty: 28 };
    const contact = c.charge + c.travel;
    drawAnnihilation(ctx, c, cast, c.charge, 'ground');
    expect(drawChoreographyMaterial).not.toHaveBeenCalled();
    drawAnnihilation(ctx, c, cast, c.charge, 'orb');
    drawAnnihilation(ctx, c, cast, contact, 'orb');
    drawAnnihilation(ctx, c, cast, contact, 'ground');
    const calls = vi.mocked(drawChoreographyMaterial).mock.calls;
    expect(calls[0][2]).toBeLessThan(16);
    expect(calls[1].slice(1, 3)).toEqual([c.impact, 54]);
    expect(calls[2].slice(1, 3)).toEqual([c.sequence?.secondary, 40]);
    expect(new Set(calls.map((call) => call[5])).size).toBe(1);
  });
  it.each([-200, 200])('accelerates the seed into target x=%i', (tx) => {
    const c = createActionChoreography(annihilationVfx.attack[0], 1, 1);
    const ctx = new ActionSpriteCommands();
    const position = vi.spyOn(ctx, 'translate');
    const cast = { id: 1, x: 0, y: 0, tx, ty: 0 };
    for (const fraction of [0, 0.5, 1])
      drawAnnihilation(ctx, c, cast, c.charge + fraction * c.travel * 0.2, 'orb');
    const [start, middle, end] = position.mock.calls.map(([x]) => x);
    expect(Math.sign(end - start)).toBe(Math.sign(tx));
    expect(Math.abs(end - middle)).toBeGreaterThan(4 * Math.abs(middle - start));
  });
  it('plays six distinct poses at one fixed size and anchor instead of scaling a still image', () => {
    const c = createActionChoreography(tigerClawVfx.attack[0], 0.5, 1);
    const ctx = new ActionSpriteCommands();
    const cast = { id: 1, x: 0, y: 0, tx: 500, ty: 20 };
    for (const time of [0, 0.03, 0.1, 0.2, 0.27, 0.36])
      drawSignatureImpact(ctx, c, cast, c.charge + c.travel + time);
    const calls = vi.mocked(drawChoreographyMaterial).mock.calls;
    expect(calls.map((call) => call[2])).toEqual([0, 1, 2, 3, 4, 5]);
    expect(new Set(calls.map((call) => call[5])).size).toBe(1);
    expect(calls.every((call) => call[3] === 0 && call[4] === 0)).toBe(true);
  });

  it('shows one contact for a coordinated volley and none outside its contact window', () => {
    const c = createActionChoreography(tigerClawVfx.attack[0], 0.5, 1);
    const ctx = new ActionSpriteCommands();
    const cast = { id: 1, x: 0, y: 0, tx: 500, ty: 20 };
    drawSignatureImpact(ctx, c, cast, 0);
    drawSignatureImpact(ctx, c, { ...cast, contact: false }, c.charge + c.travel + 0.03);
    drawSignatureImpact(ctx, c, cast, c.charge + c.travel + 0.5);
    expect(drawChoreographyMaterial).not.toHaveBeenCalled();
    drawSignatureImpact(ctx, c, cast, c.charge + c.travel + 0.03);
    expect(drawChoreographyMaterial).toHaveBeenCalledTimes(1);
  });

  it('passes fractional phases into the same interpolation used by existing sprite effects', () => {
    const c = createActionChoreography(tigerClawVfx.attack[0], 0.5, 1);
    drawSignatureImpact(
      new ActionSpriteCommands(),
      c,
      { id: 1, x: 0, y: 0, tx: 500, ty: 20 },
      c.charge + c.travel + 0.0125,
    );
    const phase = vi.mocked(drawChoreographyMaterial).mock.calls[0][2];
    expect(phase).toBeCloseTo(0.5);
  });
});
