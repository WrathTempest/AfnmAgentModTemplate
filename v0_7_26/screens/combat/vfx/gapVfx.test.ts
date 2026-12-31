import { describe, expect, it } from 'vitest';
import { techniqueMap } from '../../../data/techniques/techniques';
import { frostbiteDebuff } from '../../../data/techniques/cloud/cloud';
import { corrosion } from '../../../data/techniques/none/shadow/6/corrosion';
import { fateThread } from '../../../data/life/forms/tier2/fatewoven/fatespinner';
import { resonantDetonation } from '../../../data/life/forms/tier3/fateConduit/doomDetonator';
import { buffVisualTechnique, activeVfxModifiers } from '../../../combat/presentationVfx';
import { selectTechniqueVfx } from './techniqueVfx';
import { presentationPriority } from './presentationPriority';
import { validateVfxAction } from '../../../data/vfx/validateVfxAction';
import * as profiles from '../../../data/vfx/signatures/gapProfiles';
import { pinpointState, pearlState } from '../../../data/vfx/states/combatStates';
import type { Buff } from '../../../types/buff';

describe('reviewed combat VFX gaps', () => {
  it('retains autonomous family identity without the creator in the current stance', () => {
    for (const [buff, family] of [
      [frostbiteDebuff, 'frost'],
      [corrosion, 'shadow'],
      [fateThread, 'fate'],
      [resonantDetonation, 'resonant-detonation'],
    ] satisfies [Buff, string][]) {
      const self = buff === frostbiteDebuff || buff === corrosion || buff === fateThread;
      const technique = buffVisualTechnique(
        buff,
        [{ kind: self ? 'damageSelf' : 'damage', amount: { value: 1, stat: 'power' } }],
        { stance: { name: '', techniques: [] } },
      );
      const selections = selectTechniqueVfx({ technique, attack: !self });
      expect(
        selections.map((s) => s.definition.name),
        buff.name,
      ).toEqual([family]);
      expect(
        selections.every((s) => Boolean(s.self) === self),
        buff.name,
      ).toBe(true);
      expect(
        selections.every((s) => !s.support),
        buff.name,
      ).toBe(true);
    }
  });
  it('uses authored gestures for the reviewed payoffs and preserves P1 finishers', () => {
    for (const [name, gesture] of [
      ['Rending Claw', 'claw'],
      ['Fracturing Hammer', 'hammer'],
      ['Volatile Coalescence', 'coalesce'],
      ['Howling Wall', 'windwall'],
      ['Depraved Culmination', 'coalesce'],
      ['Descending Lotus', 'lotus'],
    ]) {
      const technique = techniqueMap[name];
      const selections = selectTechniqueVfx({ technique, attack: true }).filter(
        (s) => !s.support && !s.self,
      );
      expect(selections).toHaveLength(1);
      expect(selections[0].choreography.sequence?.kind, name).toBe(gesture);
      expect(presentationPriority(technique, selections), name).toBeLessThanOrEqual(1);
    }
    for (const profile of Object.values(profiles))
      for (const action of profile.attack)
        expect(validateVfxAction(action), action.name).toEqual([]);
  });
  it('keeps acquisition priority separate from routine crit and sonic procs', () => {
    expect(presentationPriority(techniqueMap['Pinpoint Detonation'], [])).toBe(1);
    for (const profile of [profiles.pinpointVfx, profiles.sonicVfx]) {
      const technique = {
        name: profile.name,
        icon: '',
        type: 'fist',
        vfx: [profile],
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      } satisfies Parameters<typeof selectTechniqueVfx>[0]['technique'];
      expect(presentationPriority(technique, selectTechniqueVfx({ technique, attack: true }))).toBe(
        2,
      );
    }
  });
  it('captures only active material modifiers and creates no additional attack effect', () => {
    const buff: Buff = {
      name: 'Amplifier',
      icon: '',
      stats: undefined,
      canStack: false,
      stacks: 1,
      vfxState: pearlState,
    };
    const active: Buff = {
      ...buff,
      name: 'Armed',
      vfxState: { ...pinpointState, modifier: pearlState.modifier },
      internalState: { active: 0 },
    };
    const selected = activeVfxModifiers({ buffs: [buff, active, { ...buff, stacks: 0 }] });
    expect(selected).toHaveLength(1);
    active.internalState = { active: 1 };
    expect(activeVfxModifiers({ buffs: [buff, active] })).toHaveLength(2);
    expect(selected).toHaveLength(1);
  });
});
