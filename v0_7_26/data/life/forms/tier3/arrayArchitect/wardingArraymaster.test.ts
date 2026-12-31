/**
 * Tests for the Warding Arraymaster lifeform.
 *
 * The Warding Arraymaster previously defined a technique called
 * `activateResonance` that granted the `resonantWarding` buff. The Tangled
 * Fate lifeform in tier3 fatespinner also defines a technique called
 * `activateResonance`, but as an Omen technique that grants the
 * `resonatingThreads` buff.
 *
 * Because the `techniqueMap` (built in `src/data/techniques/techniques.ts`)
 * reduces by name and the Tangled Fate spreads into `lifeformTechniques` after
 * the Array Architect, the Omen version collided with and overrode the
 * Scholar version. Any consumer that looked the Warding Arraymaster's
 * technique up by name (via `techniqueFromKnown`) would silently receive the
 * Omen variant, so the Warding Arraymaster stance rendered 4 Scholar + 1 Omen
 * instead of 5 Scholar techniques.
 *
 * The Warding Arraymaster's technique is now named `Activate Resonant
 * Warding` to match its buff, so the two lifeforms no longer collide. These
 * tests pin the Warding Arraymaster's techniques so that any future name
 * collision is caught immediately.
 */

import { describe, expect, it } from 'vitest';
import { wardingArraymaster } from './wardingArraymaster';
import { techniqueFromKnown } from '../../../../../util/techniqueFromKnown';
import { techniqueMap } from '../../../../../data/techniques/techniques';

describe('wardingArraymaster lifeform techniques', () => {
  it('defines five techniques', () => {
    expect(wardingArraymaster.techniques).toHaveLength(5);
  });

  it('defines all five techniques as Scholar (noneType: Scholar)', () => {
    for (const technique of wardingArraymaster.techniques) {
      expect(technique.type).toBe('none');
      expect(technique.noneType).toBe('Scholar');
    }
  });

  it('lists five unique technique names', () => {
    const names = wardingArraymaster.techniques.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('has a Scholar activateResonantWarding that grants resonantWarding', () => {
    // The Warding Arraymaster's renamed technique grants the `resonantWarding`
    // buff and is type Scholar. The Tangled Fate's Omen `activateResonance`
    // grants a different buff (`resonatingThreads`), so the two must share no
    // technique name.
    const wardingResonanceTechnique = wardingArraymaster.techniques.find(
      (t) => t.name === 'Activate Resonant Warding',
    );
    expect(wardingResonanceTechnique).toBeDefined();
    expect(wardingResonanceTechnique?.noneType).toBe('Scholar');

    const buffEffect = wardingResonanceTechnique?.effects.find(
      (e) => e.kind === 'buffSelf',
    ) as { kind: 'buffSelf'; buff: { name: string } } | undefined;
    expect(buffEffect?.buff.name).toBe('Resonant Warding');
  });

  it('resolves Activate Resonant Warding through the global techniqueMap as a Scholar technique', () => {
    // This is the property the bug actually broke: when the EditStance screen
    // calls `techniqueFromKnown({ name: 'Activate Resonant Warding' })`, the
    // result should be the Warding Arraymaster's Scholar version.
    const resolved = techniqueFromKnown({ name: 'Activate Resonant Warding' });
    expect(resolved.noneType).toBe('Scholar');

    const buffEffect = resolved.effects.find((e) => e.kind === 'buffSelf') as
      | { kind: 'buffSelf'; buff: { name: string } }
      | undefined;
    expect(buffEffect?.buff.name).toBe('Resonant Warding');
  });

  it('keeps every Warding Arraymaster technique intact when resolved via techniqueMap', () => {
    // Guard against the same class of bug recurring for any other name in
    // this lifeform. Each technique looked up by name must agree on its
    // noneType (Scholar) with the source definition.
    for (const technique of wardingArraymaster.techniques) {
      const resolved = techniqueMap[technique.name];
      expect(resolved, `techniqueMap missing "${technique.name}"`).toBeDefined();
      expect(resolved?.noneType).toBe('Scholar');
      expect(resolved?.name).toBe(technique.name);
    }
  });

  it('does not collide with the Tangled Fate\'s Omen Activate Resonance', () => {
    // The Warding Arraymaster and the Tangled Fate must not share a single
    // technique name. Previously both defined 'Activate Resonance' and the
    // collision caused the Omen variant to clobber the Scholar one.
    const wardingNames = new Set(wardingArraymaster.techniques.map((t) => t.name));
    const tangledFateNames = techniqueMap['Activate Resonance']
      ? ['Activate Resonance']
      : [];
    for (const name of tangledFateNames) {
      expect(wardingNames.has(name)).toBe(false);
    }
  });
});
