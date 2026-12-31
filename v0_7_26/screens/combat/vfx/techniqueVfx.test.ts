import { describe, expect, it, vi } from 'vitest';
import type { Technique } from '../../../types/technique';
import type { TechniqueVfx, VfxAction, VfxSprite } from '../../../types/vfx';
import { techniques } from '../../../data/techniques/techniques';
import { ironRose } from '../../../data/techniques/blossom/1/ironRose';
import { fungalMycelium } from '../../../data/techniques/blossom/1/fungalMycelium';
import { fungalBlight } from '../../../data/techniques/blossom/2/fungalBlight';
import { seedIronRose } from '../../../data/techniques/blossom/2/seedIronRose';
import { seedRazorRose } from '../../../data/techniques/blossom/2/seedRazorRose';
import { fistVfx } from '../../../data/vfx/techniques/fist';
import { sunVfx } from '../../../data/vfx/techniques/sun';
import { borrowedBreathVfx } from '../../../data/vfx/actions/borrowed-breath';
import { qiPunch } from '../../../data/techniques/none/newGame';
import { combatVfx, registerCombatVfx } from '../../../data/vfx/vfx';
import {
  selectTechniqueVfx,
  stanceVfxLayers,
  techniqueThemes,
  techniqueVfxDefinitions,
} from './techniqueVfx';

const sprite: VfxSprite = {
  name: 'mod/unregistered-art',
  image: 'data:image/png;base64,AA==',
  kind: 'beam',
  columns: 3,
  rows: 2,
  frames: 6,
};
const beam: VfxAction = {
  name: 'mod/custom-beam',
  delivery: 'beam',
  material: sprite,
  impact: sprite,
  charge: 0.07,
  travel: 0.2,
  hold: 1.4,
  duration: 2,
  count: 1,
  width: { base: 12, perStrength: 20 },
};
const custom: TechniqueVfx = {
  name: 'mod/custom-school',
  attack: [beam],
  support: [],
  identity: {
    name: 'mod/custom-identity',
    layers: [{ sprite, layer: 'front', x: 4, y: -90, width: 30, height: 20 }],
  },
};
const technique = (vfx: TechniqueVfx[] = [custom]): Technique => ({
  name: 'An unrelated name',
  type: 'none',
  icon: '',
  vfx,
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
});

describe('data driven technique VFX', () => {
  it('shares one release across its lifetime, sounds and visible stack copies', () => {
    const t = technique([fistVfx]);
    const cue = { technique: t, attack: true };
    const first = selectTechniqueVfx(cue);
    expect(selectTechniqueVfx(cue)).toBe(first);
    t.effects = [{ kind: 'heal', amount: { value: 1, stat: 'power' } }];
    const next = selectTechniqueVfx({ technique: t, attack: false });
    expect(next).not.toBe(first);
    expect(next.every((selection) => selection.support)).toBe(true);
  });
  it('gives the starting Qi Punch a visible caster-to-target release and contact', () => {
    const selection = selectTechniqueVfx({ technique: qiPunch, attack: true })[0];
    expect(selection.support).toBe(false);
    expect(selection.choreography.material).toBeDefined();
    expect(selection.choreography.delivery).not.toBe('contact');
    expect(selection.choreography.travel).toBeGreaterThan(0);
    expect(selection.choreography.impactSize).toBeGreaterThan(0);
  });
  it('plays an unregistered mod definition with its own sprite, motion and timing', () => {
    const selection = selectTechniqueVfx({ technique: technique(), attack: true })[0];
    expect(selection.action).toBe(beam);
    expect(selection.choreography.material).toBe(sprite);
    expect(selection.choreography.charge).toBe(0.07);
    expect(selection.choreography.hold).toBe(1.4);
    expect(selection.choreography.width).toBeCloseTo(12 + selection.strength * 20);
    expect(combatVfx[custom.name]).toBeUndefined();
  });
  it('does not reinterpret explicit data from names, schools or resource spelling', () => {
    const t = technique();
    const renamed: Technique = {
      ...t,
      name: 'Shadow Rain Sun Thunder Fist',
      type: 'cloud',
      noneType: 'Unknown mod family',
    };
    expect(techniqueThemes(renamed)).toEqual([custom.name]);
    expect(selectTechniqueVfx({ technique: renamed, attack: true })[0].action).toBe(beam);
  });
  it('shares definitions through the existing mod game-data pattern', () => {
    registerCombatVfx(custom);
    try {
      expect(combatVfx[custom.name]).toBe(custom);
    } finally {
      delete combatVfx[custom.name];
    }
  });
  it('weights persistent identity by the active stance, including repeated techniques', () => {
    const layers = stanceVfxLayers([
      technique([fistVfx]),
      technique([fistVfx]),
      technique([sunVfx]),
    ]);
    expect(layers.find((layer) => layer.identity.name === 'fist')?.share).toBeCloseTo(2 / 3);
    expect(layers.find((layer) => layer.identity.name === 'sun')?.share).toBeCloseTo(1 / 3);
    expect(stanceVfxLayers([])).toEqual([]);
    expect(stanceVfxLayers([technique()])[0].identity).toBe(custom.identity);
  });
  it('inherits school art without replacing custom releases or explicit identities', () => {
    const release = { ...custom, identity: undefined };
    const t: Technique = { ...technique([release]), type: 'fist' };
    expect(stanceVfxLayers([t])).toEqual([{ identity: fistVfx.identity, share: 1 }]);
    expect(selectTechniqueVfx({ technique: t, attack: true })[0].action).toBe(beam);
    expect(stanceVfxLayers([{ ...t, type: ['fist', 'blossom'] }])[0].identity.name).toBe(
      'fusion-blossom-fist',
    );
    expect(stanceVfxLayers([{ ...t, vfx: [custom] }])[0].identity).toBe(custom.identity);
    expect(stanceVfxLayers([{ ...t, vfx: [] }])).toEqual([]);
  });
  it('keeps the Blossom aura through seed and fungal stances (#16370)', () => {
    const opening = stanceVfxLayers([ironRose, ironRose, seedIronRose]);
    expect(opening.some((layer) => layer.identity.name === 'iron')).toBe(true);
    for (const third of [fungalBlight, fungalMycelium, seedIronRose, seedRazorRose]) {
      const layers = stanceVfxLayers([seedIronRose, seedIronRose, third]);
      expect(layers).toMatchObject([{ identity: { name: 'blossom' }, share: 1 }]);
    }
  });
  it('keeps support independent and allows a damaging healer to emit both', () => {
    const support: VfxAction = { ...beam, name: 'restoration', delivery: 'support' };
    const data: TechniqueVfx = { ...custom, support: [support] };
    const t = technique([data]);
    t.effects.push({ kind: 'heal', amount: { value: 1, stat: 'power' } });
    expect(selectTechniqueVfx({ technique: t, attack: true }).map((s) => s.action)).toEqual([
      beam,
      support,
    ]);
    t.effects = [{ kind: 'heal', amount: { value: 1, stat: 'power' } }];
    expect(selectTechniqueVfx({ technique: t, attack: false }).map((s) => s.action)).toEqual([
      support,
    ]);
  });
  it('samples predictably without consuming the combat random stream', () => {
    const random = vi.spyOn(Math, 'random');
    try {
      const t = technique([fistVfx]);
      expect(selectTechniqueVfx({ technique: t, attack: true })).toEqual(
        selectTechniqueVfx({ technique: t, attack: true }),
      );
      expect(random).not.toHaveBeenCalled();
    } finally {
      random.mockRestore();
    }
  });
  it('reserves leech releases for techniques that actually restore a resource', () => {
    const data: TechniqueVfx = { ...custom, attack: [beam, borrowedBreathVfx] };
    for (let i = 0; i < 30; i++) {
      const t = { ...technique([data]), name: `Strike ${i}` };
      expect(selectTechniqueVfx({ technique: t, attack: true })[0].action).toBe(beam);
      t.effects.push({ kind: 'heal', amount: { value: 1, stat: 'power' } });
      expect(selectTechniqueVfx({ technique: t, attack: true })[0].action).toBe(borrowedBreathVfx);
    }
  });
  it('gives every built-in technique inherited presentation data and valid finite releases', () => {
    for (const definition of Object.values(combatVfx)) {
      for (const action of definition.support)
        expect(action.delivery, definition.name).toBe('support');
      for (const action of definition.attack)
        expect(action.delivery, definition.name).not.toBe('support');
    }
    for (const t of techniques) {
      expect(techniqueVfxDefinitions(t).length, t.name).toBeGreaterThan(0);
      for (const selection of selectTechniqueVfx({ technique: t, attack: false })) {
        const c = selection.choreography;
        expect(c.duration, t.name).toBeGreaterThanOrEqual(c.charge + c.travel);
        expect(Number.isFinite(c.width), t.name).toBe(true);
        expect(selection.action.impact.image, t.name).toBeTruthy();
        if (selection.support) expect(selection.action.delivery, t.name).toBe('support');
        else expect(['contact', 'support'], t.name).not.toContain(selection.action.delivery);
      }
    }
  });
});
