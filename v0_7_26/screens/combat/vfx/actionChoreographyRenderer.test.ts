import { toxicBlossom } from '../../../data/techniques/blossom/blossom';
import { moonlight, sunlight } from '../../../data/techniques/celestial/celestial';
import { galeAspect, mistAspect } from '../../../data/techniques/cloud/cloud';
import { markOfFleeting } from '../../../data/life/forms/tier2/fatewoven/fateConduit';
import { buffVisualTechnique } from '../../../combat/presentationVfx';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { VfxSprite } from '../../../types/vfx';
import { razorSprayVfx } from '../../../data/vfx/actions/razor-spray';
import { razorPetal } from '../../../data/vfx/materials/razor-petal';
import { peachPetal } from '../../../data/vfx/materials/peach-petal';
import { ivoryPetal } from '../../../data/vfx/materials/ivory-petal';
import { razorVfx } from '../../../data/vfx/techniques/razor';
import { drawChoreographyMaterial } from './choreographyArt';
import { createActionChoreography } from './choreographyMotion';
import { drawActionChoreography } from './actionChoreographyRenderer';
import { drawVfxAction } from './vfxRenderer';
import { selectTechniqueVfx } from './techniqueVfx';
import { projectileImpactDuration } from './projectileMotion';
import { petalsSprite } from '../../../data/vfx/sprites/petals';
import type { ActionDrawContext } from './actionDrawContext';
import { moonMirrorCrescentVfx } from '../../../data/vfx/actions/moon-mirror';

vi.mock('./choreographyArt', () => ({
  drawChoreographyMaterial: vi.fn(),
  drawChoreographyRibbon: vi.fn(),
}));

const Context = vi.fn<new () => CanvasRenderingContext2D>();
const kinds: VfxSprite['kind'][] = ['projectile', 'spray', 'beam'];

beforeEach(() => vi.clearAllMocks());

it.each([
  { buff: sunlight, effects: sunlight.triggeredBuffEffects?.[0].effects },
  { buff: moonlight, effects: moonlight.triggeredBuffEffects?.[0].effects },
  { buff: galeAspect, effects: galeAspect.onRoundStartEffects },
  { buff: mistAspect, effects: mistAspect.afterTechniqueEffects },
])('omits the support particle when $buff.name triggers', ({ buff, effects }) => {
  const technique = buffVisualTechnique(buff, effects ?? [], {
    stance: { name: '', techniques: [] },
  });
  const [selection] = selectTechniqueVfx({ technique, attack: false });
  expect(selection.support).toBe(true);
  drawVfxAction(new Context(), selection, { id: 1, x: 0, y: 0, tx: 0, ty: 0 }, 0.15, false);
  expect(drawChoreographyMaterial).not.toHaveBeenCalled();
});

it('renders only contact artwork when an owned weapon supplies the attack movement', () => {
  const selection = selectTechniqueVfx({
    attack: true,
    technique: {
      name: 'Dancing Sword',
      type: 'weapon',
      icon: '',
      effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
    },
  })[0];
  const ctx = new Context();
  ctx.save = vi.fn();
  ctx.restore = vi.fn();
  ctx.translate = vi.fn();
  ctx.scale = vi.fn();
  const cast = { id: 1, x: 0, y: 0, tx: 300, ty: 40, impactOnly: true };
  const contact = selection.choreography.charge + selection.choreography.travel;
  drawVfxAction(ctx, selection, cast, contact - 0.01, false);
  expect(drawChoreographyMaterial).not.toHaveBeenCalled();
  drawVfxAction(ctx, selection, cast, contact + 0.03, false);
  expect(drawChoreographyMaterial).toHaveBeenCalled();
  for (const call of vi.mocked(drawChoreographyMaterial).mock.calls) {
    expect(call[1]).toBe(selection.choreography.impact);
  }
});

it('keeps a triggered prophecy mark compact and fades it before the next skill', () => {
  const projection = buffVisualTechnique(
    markOfFleeting,
    markOfFleeting.triggeredBuffEffects?.[0].effects ?? [],
    { stance: { name: '', techniques: [] } },
  );
  const [selection] = selectTechniqueVfx({ technique: projection, attack: true });
  const cast = { id: 1, x: 0, y: 0, tx: 0, ty: 0 };
  drawVfxAction(new Context(), selection, cast, 0.15, false);
  const burst = vi.mocked(drawChoreographyMaterial).mock.calls[0];
  expect(burst[5]).toBeLessThan(selection.choreography.size);
  expect(burst[8]).toBeGreaterThan(0);
  expect(burst[8]).toBeLessThanOrEqual(0.5);

  vi.clearAllMocks();
  drawVfxAction(new Context(), selection, cast, 0.4, false);
  expect(vi.mocked(drawChoreographyMaterial).mock.calls.every((call) => call[8] === 0)).toBe(true);
});

describe('petal contacts', () => {
  it('uses the Razor projectile and impact for Toxic Blossom status attacks', () => {
    const projection = buffVisualTechnique(toxicBlossom, toxicBlossom.afterTechniqueEffects ?? [], {
      stance: { name: '', techniques: [] },
    });
    const selections = selectTechniqueVfx({ technique: projection, attack: true });
    expect(selections).toHaveLength(1);
    expect(selections[0].action).toBe(razorVfx.attack[0]);
    expect(selections[0].support).toBe(false);
  });

  it('animates the pink Razor burst at a readable scale throughout fast and normal contacts', () => {
    const selection = selectTechniqueVfx({
      attack: true,
      technique: {
        name: 'Razor Blossom',
        type: 'blossom',
        icon: '',
        vfxResources: ['Razor Blossom'],
        effects: [{ kind: 'damage', amount: { value: 0.135, stat: 'power' } }],
      },
    })[0];
    expect(selection.action.impact.image).toBe(petalsSprite.image);
    for (const speed of [1, 0.5, 0.16]) {
      const tempo = 0.6 * speed;
      const contact = selection.choreography.charge + selection.choreography.travel;
      const duration = projectileImpactDuration(tempo);
      expect(duration * tempo).toBeGreaterThanOrEqual(0.12);
      const phases = new Set<number>();
      for (const progress of [0, 0.2, 0.4, 0.6, 0.8, 0.98]) {
        vi.clearAllMocks();
        const age = contact + duration * progress;
        drawVfxAction(
          new Context(),
          selection,
          { id: 1, recipient: 'other', x: 0, y: 0, tx: 300, ty: 40, projectileScale: 20 },
          age,
          false,
          age * tempo,
        );
        const burst = vi
          .mocked(drawChoreographyMaterial)
          .mock.calls.find((call) => call[1] === selection.action.impact);
        if (!burst) throw new Error('Missing animated Razor impact');
        phases.add(burst[2]);
        expect(burst[5] * 0.1).toBeGreaterThan(40);
        expect(burst[3]).toBe(300);
        expect(burst[4]).toBe(40);
      }
      expect(phases.size).toBe(6);
      expect(Math.min(...phases)).toBeCloseTo(0);
      expect(Math.max(...phases)).toBeGreaterThan(4.8);
    }
  });

  it.each([peachPetal, ivoryPetal, razorPetal])('draws the $name impact burst', (material) => {
    const action = createActionChoreography({ ...razorVfx.attack[0], material }, 0.5, 123);
    for (const accent of [false, true]) {
      const contact = vi.fn();
      drawActionChoreography(
        new Context(),
        action,
        { id: 1, recipient: 'other', x: 0, y: 0, tx: 300, ty: 40 },
        action.charge + action.travel + 0.06,
        0.5,
        accent,
        contact,
      );
      expect(contact).toHaveBeenCalledOnce();
      expect(contact.mock.calls[0].slice(1, 3)).toEqual([300, 40]);
    }
  });
});

it('flies the Moon Mirror crescent from the protected ally to the attacker before its contact flash', () => {
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    shadowBlur: 0,
    shadowColor: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
  } satisfies ActionDrawContext;
  const action = createActionChoreography(moonMirrorCrescentVfx, 0.5, 123);
  const cast = { id: 1, x: 0, y: 0, tx: 300, ty: 0 };
  const contact = vi.fn();
  drawActionChoreography(ctx, action, cast, action.travel / 2, 0.5, false, contact);
  expect(ctx.translate).toHaveBeenCalledWith(150, expect.any(Number));
  expect(ctx.stroke).toHaveBeenCalled();
  expect(contact).not.toHaveBeenCalled();
  ctx.translate.mockClear();
  drawActionChoreography(ctx, action, cast, action.travel * 0.8, 0.5, false, contact);
  expect(ctx.translate).toHaveBeenCalledWith(240, expect.any(Number));
  expect(contact).not.toHaveBeenCalled();
  ctx.stroke.mockClear();
  drawActionChoreography(ctx, action, cast, action.travel + 0.05, 0.5, false, contact);
  expect(contact).toHaveBeenCalledTimes(1);
  expect(ctx.stroke).not.toHaveBeenCalled();
});

describe('spray contacts', () => {
  it.each(kinds)('respects the %s material contact setting while retaining the spray', (kind) => {
    const movement = razorPetal.movement;
    if (!movement) throw new Error('Razor petals need a movement definition');
    for (const impact of [false, true, undefined]) {
      vi.clearAllMocks();
      const material: VfxSprite = { ...razorPetal, kind, movement: { ...movement, impact } };
      const action = createActionChoreography({ ...razorSprayVfx, material }, 0.5, 123);
      const contact = vi.fn();
      drawActionChoreography(
        new Context(),
        action,
        { id: 1, recipient: 'other', x: 0, y: 0, tx: 300, ty: 0 },
        action.charge + action.travel + 0.06,
        0.5,
        false,
        contact,
      );
      expect(drawChoreographyMaterial).toHaveBeenCalled();
      expect(contact).toHaveBeenCalledTimes(impact === false ? 0 : 1);
    }
  });
});
