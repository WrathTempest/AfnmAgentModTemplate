import { beforeEach, expect, it, vi } from 'vitest';
import { celestialRod } from '../../../data/techniques/celestial/manual/2/celestialRod';
import { celestialRodVfx, heavenPiercingRodVfx } from '../../../data/vfx/signatures/celestial-rod';
import { buffVisualTechnique } from '../../../combat/presentationVfx';
import { selectTechniqueVfx } from './techniqueVfx';
import { createActionChoreography } from './choreographyMotion';
import { drawChoreographyMaterial } from './choreographyArt';
import { ActionSpriteCommands } from './actionSpriteRenderer';
import { drawAuthoredSignature } from './authoredSignatureChoreography';
import { drawSignatureImpact } from './signatureImpact';
import { signatureHarmonic } from '../../../data/vfx/sprites/signature-harmonic';

vi.mock('./choreographyArt', () => ({ drawChoreographyMaterial: vi.fn() }));
beforeEach(() => vi.clearAllMocks());

const c = createActionChoreography(celestialRodVfx.attack[0], 0.5, 1);
const cast = { id: 1, x: 100, y: 50, tx: 450, ty: 350, targetSize: 40 };

it('replaces the entire Heaven-Piercing impact without drawing the old burst', () => {
  const piercing = createActionChoreography(heavenPiercingRodVfx.attack[0], 0.5, 1);
  const ctx = new ActionSpriteCommands();
  const stroke = vi.spyOn(ctx, 'stroke');
  const contact = piercing.charge + piercing.travel;
  drawSignatureImpact(ctx, piercing, cast, contact - 0.01);
  expect(stroke).not.toHaveBeenCalled();
  drawAuthoredSignature(ctx, piercing, cast, contact + 0.1, false);
  expect(stroke).not.toHaveBeenCalled();
  drawSignatureImpact(ctx, piercing, cast, contact + 0.1);
  expect(stroke).not.toHaveBeenCalled();
  const painted = vi.mocked(drawChoreographyMaterial).mock.calls;
  expect(painted).toHaveLength(1);
  expect(painted[0][1]).toBe(piercing.impact);
  expect(painted[0][1]).not.toBe(c.impact);
  vi.mocked(drawChoreographyMaterial).mockClear();
  stroke.mockClear();
  drawSignatureImpact(ctx, piercing, cast, contact + piercing.hold + 1);
  expect(stroke).not.toHaveBeenCalled();
  expect(drawChoreographyMaterial).not.toHaveBeenCalled();
});

it('selects the missile release for the rod buff when its damage fires', () => {
  const effect = celestialRod.effects.find((entry) => entry.kind === 'buffSelf');
  if (effect?.kind !== 'buffSelf') throw new Error('Missing celestial rod');
  const effects = (effect.buff.triggeredBuffEffects?.[0].effects ?? []).filter(
    (entry) => entry.kind === 'damage' && entry.vfx === undefined,
  );
  const technique = buffVisualTechnique(effect.buff, effects, {
    stance: { name: '', techniques: [celestialRod] },
  });
  const selections = selectTechniqueVfx({ technique, attack: true });
  expect(selections).toHaveLength(1);
  expect(selections[0].choreography.sequence?.kind).toBe('kinetic-strike');
  expect(selections[0].choreography.origins).toEqual({ resource: 'Celestial Rod', launch: true });
  expect(effect.buff.combatImage).toMatchObject({ position: 'floating', flight: 'hover' });
});

it.each([450, -250])('accelerates along one straight line toward target x=%i', (tx) => {
  const ctx = new ActionSpriteCommands();
  const target = { ...cast, tx };
  for (const progress of [0.25, 0.5, 0.75, 0.99])
    drawAuthoredSignature(ctx, c, target, c.charge + c.travel * progress, false);
  const samples = vi.mocked(drawChoreographyMaterial).mock.calls;
  expect(samples).toHaveLength(4);
  const firstDrop = samples[1][4] - samples[0][4];
  const secondDrop = samples[2][4] - samples[1][4];
  expect(secondDrop).toBeGreaterThan(firstDrop * 2);
  for (const sample of samples) {
    expect((sample[3] - target.x) / (target.tx - target.x)).toBeCloseTo(
      (sample[4] - target.y) / (target.ty - target.y),
    );
    expect(sample[7]).toBeCloseTo(Math.atan2(target.ty - target.y, target.tx - target.x));
  }
  expect(samples[3][4]).toBeGreaterThan(cast.ty - 12);
  expect(samples[3][5]).toBeLessThan(c.size * 0.25);
  expect(samples[3][6]).toBe(c.size);
});

it('keeps owned projectile dimensions independent of attack size and scales them together', () => {
  const ctx = new ActionSpriteCommands();
  for (const [attackSize, ownedSize] of [
    [300, 125],
    [600, 125],
    [300, 250],
  ]) {
    drawAuthoredSignature(
      ctx,
      { ...c, size: attackSize },
      { ...cast, ownedProjectileSize: ownedSize },
      c.charge + c.travel / 2,
      false,
    );
  }
  const [first, stronger, larger] = vi.mocked(drawChoreographyMaterial).mock.calls;
  expect(first[5]).toBeGreaterThan(0);
  expect(first[6]).toBeGreaterThan(0);
  expect(stronger[5]).toBe(first[5]);
  expect(stronger[6]).toBe(first[6]);
  if (first[6] === undefined) throw new Error('Missing projectile height');
  expect(larger[5]).toBeCloseTo(first[5] * 2);
  expect(larger[6]).toBeCloseTo(first[6] * 2);
});

it('shows the projectile only during flight and a large animated burst on contact', () => {
  const ctx = new ActionSpriteCommands();
  drawAuthoredSignature(ctx, c, cast, c.charge / 2, false);
  expect(drawChoreographyMaterial).not.toHaveBeenCalled();
  const contact = c.charge + c.travel;
  drawAuthoredSignature(ctx, c, cast, contact + 0.1, false);
  expect(vi.mocked(drawChoreographyMaterial).mock.calls.every((call) => call[1] === c.impact)).toBe(
    true,
  );
  vi.clearAllMocks();
  drawSignatureImpact(ctx, c, cast, contact + 0.1);
  const impact = vi.mocked(drawChoreographyMaterial).mock.calls[0];
  expect(impact[1]).toBe(c.impact);
  expect(impact[1]).toBe(signatureHarmonic);
  expect(impact[5]).toBe(210);
  expect(impact[2]).toBeGreaterThan(0);
  vi.clearAllMocks();
  drawAuthoredSignature(ctx, c, cast, contact + c.hold, false);
  drawSignatureImpact(ctx, c, cast, contact + c.hold);
  expect(drawChoreographyMaterial).not.toHaveBeenCalled();
});
