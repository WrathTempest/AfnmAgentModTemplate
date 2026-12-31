import { describe, expect, it } from 'vitest';
import type { Technique, TechniqueEffect } from '../../../types/technique';
import type { Buff } from '../../../types/buff';
import type { TechniqueVfx, VfxMapping } from '../../../types/vfx';
import type { RealTechniqueElement } from '../../../types/element';
import { bloodVfx } from '../../../data/vfx/techniques/blood';
import { celestialVfx } from '../../../data/vfx/techniques/celestial';
import { moonVfx } from '../../../data/vfx/techniques/moon';
import { sunVfx } from '../../../data/vfx/techniques/sun';
import { thunderVfx } from '../../../data/vfx/techniques/thunder';
import { lightningStrike } from '../../../data/techniques/cloud/1/lightningStrike';
import { windCutter } from '../../../data/techniques/cloud/1/windCutter';
import { shadowVfx } from '../../../data/vfx/techniques/shadow';
import { originVfx } from '../../../data/vfx/techniques/origin';
import { nativeVfx } from '../../../data/vfx/techniques/native';
import { qiVfx } from '../../../data/vfx/techniques/qi';
import { galeVfx } from '../../../data/vfx/techniques/gale';
import { puppetTypes } from '../../trainingGround/puppetData';
import { combatVfx, registerCombatVfx } from '../../../data/vfx/vfx';
import { resolveTechniqueVfx } from './vfxMapping';
import { selectTechniqueVfx, stanceVfxLayers, techniqueThemes } from './techniqueVfx';

const damage: TechniqueEffect = { kind: 'damage', amount: { value: 1, stat: 'power' } };
const heal: TechniqueEffect = { kind: 'heal', amount: { value: 1, stat: 'power' } };
const technique = (type: Technique['type'] = 'blood'): Technique => ({
  name: 'A newly added technique',
  icon: '',
  type,
  effects: [damage],
});
const mapped = (name: string, mappings: VfxMapping[]): TechniqueVfx => ({
  ...bloodVfx,
  name,
  mappings,
});

describe('hierarchical VFX mappings', () => {
  it('refreshes indexed schools when a mod edits an array in place', () => {
    const schools: RealTechniqueElement[] = ['blood', 'cloud'];
    const combo = mapped('live combo', [{ type: schools, effect: 'damage' }]);
    const base = mapped('base', [{ type: 'blood' }]);
    const library = [base, combo];
    expect(resolveTechniqueVfx(technique(['blood', 'cloud']), damage, library)).toEqual([combo]);
    schools.push('fist');
    expect(resolveTechniqueVfx(technique(['blood', 'cloud']), damage, library)).toEqual([base]);
    expect(resolveTechniqueVfx(technique(['fist', 'cloud', 'blood']), damage, library)).toEqual([
      combo,
    ]);
  });

  it('preserves live resource refinements and registration-order overrides', () => {
    const resources = ['Chosen'];
    const base = mapped('base', [{ type: 'blood' }]);
    const override = mapped('override', [{ type: 'blood' }]);
    const refined = mapped('refined', [{ type: 'blood', resources }]);
    const library = [base, refined];
    const t = { ...technique(), vfxResources: ['Chosen'] };
    expect(resolveTechniqueVfx(t, damage, library)).toEqual([refined]);
    resources[0] = 'Other';
    expect(resolveTechniqueVfx(t, damage, library)).toEqual([base]);
    library.push(override);
    expect(resolveTechniqueVfx(t, damage, library)).toEqual([override]);
    library.reverse();
    expect(resolveTechniqueVfx(t, damage, library)).toEqual([base]);
  });

  it('provides distinct source-to-target deliveries for common energy attacks', () => {
    expect(new Set(qiVfx.attack.map((action) => action.delivery))).toEqual(
      new Set(['beam', 'arc-volley']),
    );
    expect(galeVfx.attack.every((action) => action.material?.kind === 'projectile')).toBe(true);
    for (const definition of [sunVfx, moonVfx, celestialVfx]) {
      expect(new Set(definition.attack.map((action) => action.delivery))).toEqual(
        new Set(['beam']),
      );
      expect(definition.attack.every((action) => action.material?.kind === 'beam')).toBe(true);
    }
  });
  it('gives the wooden puppet physical attacks without adding a content override', () => {
    const puppet = puppetTypes.find((entry) => entry.id === 'hard');
    if (!puppet) throw new Error('Wooden Puppet missing');
    const strike = puppet.createPuppet(1, 'bodyForging', 'Early').stances[0].techniques[0];
    expect(strike.vfx).toBeUndefined();
    expect(techniqueThemes(strike)).toEqual(['native']);
    for (const enhancement of [0, 10, 100]) {
      const [selection] = selectTechniqueVfx({
        technique: { ...strike, enhancement },
        attack: true,
      });
      expect(selection.definition).toBe(nativeVfx);
      expect(['contact', 'ground-chain']).toContain(selection.action.delivery);
    }
    expect(
      nativeVfx.attack.every((action) => ['contact', 'ground-chain'].includes(action.delivery)),
    ).toBe(true);
  });
  it('inherits a type default without a per-technique binding', () => {
    expect(techniqueThemes(technique())).toEqual(['blood']);
    expect(selectTechniqueVfx({ technique: technique(), attack: true })[0].definition).toBe(
      bloodVfx,
    );
  });
  it('prefers type + effect over the type default and falls back for other effects', () => {
    const base = mapped('base', [{ type: 'blood' }]);
    const hit = mapped('blood damage', [{ type: 'blood', effect: 'damage' }]);
    const t = technique();
    expect(resolveTechniqueVfx(t, damage, [hit, base])).toEqual([hit]);
    expect(resolveTechniqueVfx(t, heal, [hit, base])).toEqual([base]);
  });
  it('prefers an unordered dual-type + effect mapping over both schools', () => {
    const single = mapped('blood damage', [{ type: 'blood', effect: 'damage' }]);
    const combo = mapped('storm blood', [{ type: ['blood', 'cloud'], effect: 'damage' }]);
    expect(resolveTechniqueVfx(technique(['cloud', 'blood']), damage, [combo, single])).toEqual([
      combo,
    ]);
    expect(
      resolveTechniqueVfx(technique(['blood', 'blood', 'cloud']), damage, [combo, single]),
    ).toEqual([combo]);
    expect(resolveTechniqueVfx(technique(['blood', 'fist']), damage, [combo, single])).toEqual([
      single,
    ]);
  });
  it('falls back through single-school effect rules before a combined default', () => {
    const blood = mapped('blood damage', [{ type: 'blood', effect: 'damage' }]);
    const cloud = mapped('cloud', [{ type: 'cloud' }]);
    const combined = mapped('combined', [{ type: ['blood', 'cloud'] }]);
    expect(
      resolveTechniqueVfx(technique(['blood', 'cloud']), damage, [combined, blood, cloud]),
    ).toEqual([blood, cloud]);
    expect(
      resolveTechniqueVfx(technique(['blood', 'cloud']), heal, [combined, blood, cloud]),
    ).toEqual([combined]);
  });
  it('keeps a single-effect override independent of every other effect', () => {
    const override = mapped('unique hit', []);
    const hit: TechniqueEffect = { ...damage, vfx: [override] };
    const t = { ...technique(), effects: [hit, heal] };
    expect(resolveTechniqueVfx(t, hit)).toEqual([override]);
    expect(resolveTechniqueVfx(t, heal)).toEqual([bloodVfx]);
    const selections = selectTechniqueVfx({ technique: t, attack: true });
    expect(selections.map((s) => [s.definition.name, s.support])).toEqual([
      ['unique hit', false],
      ['blood', true],
    ]);
  });
  it('allows effect overrides to replace or disable a whole-technique override', () => {
    const override = mapped('whole technique', []),
      specific = mapped('only this hit', []);
    const t = { ...technique(), vfx: [override] };
    expect(resolveTechniqueVfx(t, { ...damage, vfx: [specific] })).toEqual([specific]);
    expect(resolveTechniqueVfx(t, { ...damage, vfx: [] })).toEqual([]);
    expect(resolveTechniqueVfx(t, heal)).toEqual([override]);
  });
  it('recognises existing Cloud resources without technique names or manual bindings', () => {
    expect(lightningStrike.vfx).toBeUndefined();
    expect(techniqueThemes({ ...lightningStrike, name: 'Renamed by a mod' })).toEqual(['thunder']);
    expect(techniqueThemes(windCutter)).toEqual(['gale']);
    expect(techniqueThemes({ ...technique('cloud'), name: 'Thunder lightning frost' })).toEqual([
      'cloud',
    ]);
  });
  it('uses the resource on each effect before resources elsewhere in a mixed technique', () => {
    const buff = (name: string): Buff => ({
      name,
      type: 'celestial',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: undefined,
    });
    const light: TechniqueEffect = {
      ...damage,
      condition: { kind: 'buff', buff: buff('Sunlight'), count: 1, mode: 'more' },
    };
    const dark: TechniqueEffect = {
      kind: 'barrier',
      amount: { value: 1, stat: 'power' },
      condition: { kind: 'buff', buff: buff('Moonlight'), count: 1, mode: 'more' },
    };
    const t = { ...technique('celestial'), effects: [light, dark] };
    expect(resolveTechniqueVfx(t, light)).toEqual([sunVfx]);
    expect(resolveTechniqueVfx(t, dark)).toEqual([moonVfx]);
    expect(techniqueThemes(t)).toEqual(['sun', 'moon']);
    expect(stanceVfxLayers([t]).reduce((sum, layer) => sum + layer.share, 0)).toBeCloseTo(1);
  });
  it('keeps neutral families and Origin ahead of generic defaults', () => {
    expect(resolveTechniqueVfx({ ...technique('none'), noneType: 'Shadow' }, damage)).toEqual([
      shadowVfx,
    ]);
    expect(resolveTechniqueVfx(technique('origin'), damage)).toEqual([originVfx]);
    expect(resolveTechniqueVfx(technique('none'), damage)).toEqual([nativeVfx]);
    expect(
      resolveTechniqueVfx({ ...technique('none'), noneType: 'Unmapped family' }, damage),
    ).toEqual([nativeVfx]);
  });
  it('uses school/effect defaults and keeps resource-specific defaults within that branch', () => {
    const t = technique('celestial');
    expect(resolveTechniqueVfx(t, damage)).toEqual([sunVfx]);
    expect(
      resolveTechniqueVfx(t, { kind: 'barrier', amount: { value: 1, stat: 'power' } }),
    ).toEqual([moonVfx]);
    expect(resolveTechniqueVfx(t, heal)).toEqual([celestialVfx]);
    expect(
      resolveTechniqueVfx(
        { ...t, vfxResources: ['Sunlight'] },
        { kind: 'barrier', amount: { value: 1, stat: 'power' } },
      ),
    ).toEqual([sunVfx]);
  });
  it('lets a registered mod add or replace a rule without editing game content', () => {
    const custom = mapped('test-mod:scarlet-ray', [{ type: 'blood', effect: 'damage' }]);
    registerCombatVfx(custom);
    try {
      expect(resolveTechniqueVfx(technique(), damage)).toEqual([custom]);
      expect(resolveTechniqueVfx(technique(), heal)).toEqual([bloodVfx]);
      expect(resolveTechniqueVfx({ ...lightningStrike }, damage)).toEqual([thunderVfx]);
    } finally {
      delete combatVfx[custom.name];
    }
  });
  it('coalesces repeated effects using the same pool and keeps hostile and beneficial art separate', () => {
    const t = { ...technique(), effects: [damage, damage, heal, heal] };
    const selections = selectTechniqueVfx({ technique: t, attack: true });
    expect(selections).toHaveLength(2);
    expect(selections.filter((s) => s.support).every((s) => s.action.delivery === 'support')).toBe(
      true,
    );
    expect(selections.filter((s) => !s.support).every((s) => s.action.delivery !== 'support')).toBe(
      true,
    );
  });
  it('keeps attack timing first even when support effects are authored before damage', () => {
    const t = { ...technique(), effects: [heal, damage] };
    const selections = selectTechniqueVfx({ technique: t, attack: true });
    expect(selections.map((selection) => selection.support)).toEqual([false, true]);
    expect(t.effects).toEqual([heal, damage]);
  });
});
