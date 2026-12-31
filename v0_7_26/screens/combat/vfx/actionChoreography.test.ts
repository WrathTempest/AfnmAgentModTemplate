import { describe, expect, it, vi } from 'vitest';
import { writeFileSync } from 'node:fs';
import { techniques } from '../../../data/techniques/techniques';
import { combatVfx } from '../../../data/vfx/vfx';
import { sanguineNeedleVfx } from '../../../data/vfx/actions/sanguine-needle';
import { forgingSwordVfx } from '../../../data/vfx/actions/forging-sword';
import { soulVfx } from '../../../data/vfx/techniques/soul';
import { bloodBlade } from '../../../data/vfx/materials/blood-blade';
import { soulWisp } from '../../../data/vfx/materials/soul-wisp';
import { swordFlight } from '../../../data/vfx/materials/sword-flight';
import { prismNeedle } from '../../../data/vfx/materials/prism-needle';
import {
  arcPoint,
  createActionChoreography,
  fallingVolleyPoint,
  groundEruptions,
  isSelfVfxCast,
  timedGroundEruptions,
} from './choreographyMotion';
import { projectileEndpoint, projectilePoint, projectileProgress } from './projectileMotion';
import { selectTechniqueVfx } from './techniqueVfx';
import type { Technique } from '../../../types/technique';

const attack: Technique = {
  name: 'Soulflight',
  vfx: [soulVfx],
  icon: '',
  type: 'none',
  noneType: 'Soul',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};
describe('combat effect choreography', () => {
  it('distinguishes self effects from other actors even when they overlap', () => {
    const cast = { id: 1, x: 80, y: 120, tx: 80, ty: 120 };
    expect(isSelfVfxCast(cast)).toBe(true);
    expect(isSelfVfxCast({ ...cast, recipient: 'other' })).toBe(false);
    expect(isSelfVfxCast({ ...cast, targets: [{ x: 200, y: 120 }] })).toBe(false);
    expect(isSelfVfxCast({ ...cast, tx: 200 })).toBe(false);
    expect(isSelfVfxCast({ ...cast, recipient: 'self' })).toBe(true);
  });
  it('synchronizes the final ground eruption with the release contact time', () => {
    for (const travel of [0.18, 0.52, 0.9]) {
      const events = timedGroundEruptions({ x: 0, y: 80 }, { x: 400, y: 100 }, 7, 0.1, travel);
      expect(events.at(-1)?.start).toBeCloseTo(0.1 + travel);
      expect(events.at(-1)?.x).toBe(400);
      expect(events.every((e, i) => i === 0 || e.start > events[i - 1].start)).toBe(true);
    }
  });
  it('gives piercing shots a prompt accelerating release while wisps and formations retain their own pacing', () => {
    const needle = createActionChoreography(
      { ...sanguineNeedleVfx, delivery: 'arc-volley', material: bloodBlade },
      0.7,
      53,
    );
    const wisp = createActionChoreography(
      { ...sanguineNeedleVfx, delivery: 'arc-volley', material: soulWisp, travel: 0.65 },
      0.7,
      53,
    );
    const rain = createActionChoreography(
      { ...forgingSwordVfx, delivery: 'rain', material: prismNeedle, travel: 0.9 },
      0.7,
      53,
    );
    expect(needle.charge).toBeLessThan(0.08);
    expect(needle.travel).toBeLessThan(wisp.travel);
    expect(needle.travel).toBeLessThan(rain.travel);
    const source = { x: 0, y: 0 },
      target = { x: 400, y: 0 };
    const a = projectilePoint(bloodBlade.movement!, needle, source, target, 0.2, 0, 1);
    const b = projectilePoint(bloodBlade.movement!, needle, source, target, 0.4, 0, 1);
    const c = projectilePoint(bloodBlade.movement!, needle, source, target, 0.6, 0, 1);
    expect(c.x - b.x).toBeGreaterThan(b.x - a.x);
  });
  it('keeps ordinary blade volleys close to the firing line in both facings', () => {
    const c = createActionChoreography(
      { ...forgingSwordVfx, delivery: 'arc-volley', material: swordFlight },
      0.5,
      291,
    );
    const source = { x: 0, y: 100 };
    for (const x of [-400, 400]) {
      const target = { x, y: 100 };
      for (let i = 0; i < c.count; i++) {
        expect(projectilePoint(swordFlight.movement!, c, source, target, 0, i, c.count)).toEqual(
          source,
        );
        const arrival = projectilePoint(swordFlight.movement!, c, source, target, 1, i, c.count);
        expect(arrival.x).toBe(target.x);
        expect(arrival.y).toBeCloseTo(target.y);
        for (let frame = 0; frame <= 60; frame++) {
          const point = projectilePoint(
            swordFlight.movement!,
            c,
            source,
            target,
            frame / 60,
            i,
            c.count,
          );
          expect(Math.abs(point.y - source.y)).toBeLessThanOrEqual(46);
        }
      }
    }
  });
  it('spreads volley contact across the body without merging every payload at one pixel', () => {
    const c = createActionChoreography(
      { ...forgingSwordVfx, delivery: 'arc-volley', material: swordFlight },
      0.8,
      730,
    );
    const target = { x: 400, y: 100 };
    const contacts = Array.from({ length: c.count }, (_, index) =>
      projectileEndpoint(c, target, index, c.count),
    );
    expect(new Set(contacts.map((point) => point.y)).size).toBe(c.count);
    expect(
      contacts.every((point) => point.x === target.x && Math.abs(point.y - target.y) <= 24),
    ).toBe(true);
  });
  it('staggered departures all contact their recipient at the release impact time', () => {
    for (const delivery of ['arc-volley', 'rain', 'orbit-dive', 'converge'] as const) {
      const c = createActionChoreography(
        { ...forgingSwordVfx, delivery, material: swordFlight },
        0.8,
        730,
      );
      for (let i = 0; i < c.count; i++) {
        expect(projectileProgress(c, i, c.count, c.charge + c.travel)).toBeCloseTo(1);
        expect(projectileProgress(c, i, c.count, c.charge + c.travel - 0.01)).toBeLessThan(1);
      }
    }
  });
  it('launches every falling strike from its caster and descends onto its own recipient', () => {
    const caster = { x: 80, y: 120 };
    for (const recipient of [
      { x: 440, y: 150 },
      { x: -280, y: 60 },
      { x: 80, y: 260 },
    ]) {
      expect(fallingVolleyPoint(caster, recipient, 0, 140)).toEqual(caster);
      expect(fallingVolleyPoint(caster, recipient, 1, 140)).toEqual(recipient);
      const launch = fallingVolleyPoint(caster, recipient, 0.02, 140);
      expect(Math.hypot(launch.x - caster.x, launch.y - caster.y)).toBeLessThan(15);
      const crest = fallingVolleyPoint(caster, recipient, 0.65, 140);
      expect(crest.y).toBeLessThan(Math.min(caster.y, recipient.y) - 100);
      const descent = fallingVolleyPoint(caster, recipient, 0.9, 140);
      expect(descent.y).toBeGreaterThan(crest.y);
    }
  });
  it('turns through the crest without teleporting or snapping its heading', () => {
    const caster = { x: 0, y: 80 },
      recipient = { x: 300, y: 100 };
    const before = fallingVolleyPoint(caster, recipient, 0.6499, 140);
    const crest = fallingVolleyPoint(caster, recipient, 0.65, 140);
    const after = fallingVolleyPoint(caster, recipient, 0.6501, 140);
    expect(Math.hypot(crest.x - before.x, crest.y - before.y)).toBeLessThan(0.1);
    expect(Math.hypot(after.x - crest.x, after.y - crest.y)).toBeLessThan(0.1);
    const incoming = Math.atan2(crest.y - before.y, crest.x - before.x);
    const outgoing = Math.atan2(after.y - crest.y, after.x - crest.x);
    expect(Math.abs(incoming - outgoing)).toBeLessThan(0.01);
  });
  it('uses genuinely arcing flight in either facing while preserving the endpoints', () => {
    for (const end of [
      { x: 300, y: 20 },
      { x: -300, y: -20 },
    ]) {
      expect(arcPoint({ x: 0, y: 0 }, end, 0, 70)).toEqual({ x: 0, y: 0 });
      expect(arcPoint({ x: 0, y: 0 }, end, 1, 70)).toEqual(end);
      const midpoint = arcPoint({ x: 0, y: 0 }, end, 0.5, 70);
      expect(midpoint.x).toBe(end.x / 2);
      expect(midpoint.y).toBe(end.y / 2 - 70);
    }
  });
  it('advances ground eruptions through space and time instead of stacking them at the target', () => {
    const events = groundEruptions({ x: 0, y: 80 }, { x: 300, y: 100 }, 6, 0.2);
    expect(events[0].x).toBe(50);
    expect(events.at(-1)?.x).toBe(300);
    expect(new Set(events.map((event) => event.x)).size).toBe(6);
    expect(
      events.every((event, index) => index === 0 || event.start > events[index - 1].start),
    ).toBe(true);
    expect(events.at(-1)?.y).toBe(100);
  });
  it('keeps selection stable without consuming combat randomness', () => {
    const random = vi.spyOn(Math, 'random');
    try {
      const a = selectTechniqueVfx({ technique: attack, attack: true })[0].choreography;
      expect(selectTechniqueVfx({ technique: attack, attack: true })[0].choreography).toEqual(a);
      expect(a.impact).toBeDefined();
      expect(random).not.toHaveBeenCalled();
    } finally {
      random.mockRestore();
    }
  });
  it('keeps all registered choices in data and offers varied delivery patterns', () => {
    const deliveries = new Set<string>();
    for (const definition of Object.values(combatVfx))
      for (const action of definition.attack) {
        expect(action.impact.image, definition.name).toBeTruthy();
        deliveries.add(action.delivery);
      }
    expect(deliveries.size).toBeGreaterThanOrEqual(9);
  });
  it('selects varied behaviour across the actual technique catalogue and keeps support separate', () => {
    const counts = new Map<string, number>();
    const examples: Record<string, string[]> = {};
    for (const technique of techniques)
      for (const selection of selectTechniqueVfx({ technique, attack: false })) {
        if (selection.support) {
          expect(selection.action.delivery, technique.name).toBe('support');
          continue;
        }
        const c = selection.choreography;
        if (!c) continue;
        counts.set(c.delivery, (counts.get(c.delivery) ?? 0) + 1);
        (examples[c.delivery] ??= []).push(technique.name);
        expect(c.duration, technique.name).toBeGreaterThan(c.charge + c.travel);
      }
    for (const pattern of [
      'beam',
      'ground-chain',
      'spray',
      'arc-volley',
      'rain',
      'orbit-dive',
      'converge',
      'drain',
      'sweep',
    ])
      expect(counts.get(pattern) ?? 0, pattern).toBeGreaterThan(0);

    if (process.env.AUDIT_COMBAT_VFX)
      writeFileSync(
        'tmp/choreography-audit.json',
        JSON.stringify({ counts: Object.fromEntries(counts), examples }, null, 2),
      );
  });
});
