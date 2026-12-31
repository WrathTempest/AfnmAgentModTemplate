import { beforeEach, expect, it, vi } from 'vitest';
import { meteor } from '../../../data/techniques/celestial/celestial';
import { meteorVfx } from '../../../data/vfx/signatures/meteor';
import { buffVisualTechnique, buffVfxEmitter } from '../../../combat/presentationVfx';
import { selectTechniqueVfx } from './techniqueVfx';
import { createActionChoreography } from './choreographyMotion';
import { drawChoreographyMaterial, drawChoreographyRibbon } from './choreographyArt';
import { ActionSpriteCommands } from './actionSpriteRenderer';
import { drawAuthoredSignature } from './authoredSignatureChoreography';
import { drawSignatureImpact } from './signatureImpact';

vi.mock('./choreographyArt', () => ({
  drawChoreographyMaterial: vi.fn(),
  drawChoreographyRibbon: vi.fn(),
}));
beforeEach(() => vi.clearAllMocks());

const c = createActionChoreography(meteorVfx.attack[0], 0.6, 123);
const cast = { id: 1, x: 100, y: 40, tx: 440, ty: 330, targetSize: 40 };

it('preserves the real meteor instance and its signature when it detonates', () => {
  const buff = { ...meteor, uniqueId: 'meteor-a', internalState: { mass: 18 } };
  const technique = buffVisualTechnique(buff, meteor.onRoundEffects ?? [], {
    stance: { name: '', techniques: [] },
  });
  const cue = { attack: true, technique, emitter: buffVfxEmitter(buff, { entityType: 'Player' }) };
  expect(cue.emitter?.instance).toBe('meteor-a');
  const selections = selectTechniqueVfx(cue);
  expect(selections).toHaveLength(1);
  expect(selections[0].choreography.sequence?.kind).toBe('meteor');
  expect(selections[0].choreography.origins).toEqual({ resource: 'Meteor', launch: true });
});

it('launches immediately from its orbit with a painted trail and embers', () => {
  const ctx = new ActionSpriteCommands();
  expect(c.charge).toBe(0);
  drawAuthoredSignature(ctx, c, cast, 0, false);
  const launch = vi.mocked(drawChoreographyMaterial).mock.calls.at(-1);
  expect(launch?.slice(3, 5)).toEqual([cast.x, cast.y]);
  vi.clearAllMocks();
  drawAuthoredSignature(ctx, c, cast, c.charge + c.travel * 0.75, false);
  expect(drawChoreographyRibbon).toHaveBeenCalledTimes(1);
  expect(drawChoreographyMaterial).toHaveBeenCalledTimes(6);
  const body = vi.mocked(drawChoreographyMaterial).mock.calls.at(-1);
  expect(body?.[5]).toBe(c.size);
  expect(body?.[3]).toBeGreaterThan(cast.x);
  expect(body?.[4]).toBeGreaterThan(cast.y);
});

it('lands with a large animated impact, celestial flash and lingering ejecta, then clears', () => {
  const ctx = new ActionSpriteCommands();
  const contact = c.charge + c.travel;
  drawAuthoredSignature(ctx, c, cast, contact + 0.1, false);
  expect(
    vi
      .mocked(drawChoreographyMaterial)
      .mock.calls.some((call) => call[1] === c.sequence?.secondary),
  ).toBe(true);
  drawSignatureImpact(ctx, c, cast, contact + 0.1);
  const impact = vi.mocked(drawChoreographyMaterial).mock.calls.at(-1);
  expect(impact?.[1]).toBe(c.impact);
  expect(impact?.[5]).toBeGreaterThan(95);
  vi.clearAllMocks();
  drawAuthoredSignature(ctx, c, cast, contact + 0.65, false);
  expect(drawChoreographyMaterial).toHaveBeenCalledTimes(10);
  vi.clearAllMocks();
  drawAuthoredSignature(ctx, c, cast, contact + c.hold, false);
  drawSignatureImpact(ctx, c, cast, contact + c.hold);
  expect(drawChoreographyMaterial).not.toHaveBeenCalled();
});
