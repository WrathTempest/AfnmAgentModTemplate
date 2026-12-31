/**
 * Tests for getItemBorderCol and getTechniqueBackgroundGradient, pure CSS or
 * colour utility functions that map item or technique data to display strings.
 */
import { describe, expect, it } from 'vitest';
import { getItemBorderCol } from './getItemBorderCol';
import { getTechniqueBackgroundGradient } from './getTechniqueBackgroundGradient';
import { elementToColour, elementToColourRaw, techniqueElements, TechniqueElement } from '../types/element';
import type { RealTechniqueElement } from '../types/element';
import { itemKinds } from '../types/item';
import type { Technique } from '../types/technique';

// ── getItemBorderCol ──────────────────────────────────────────────────────────

describe('getItemBorderCol', () => {
  it('returns a non-empty string for every ItemKind', () => {
    for (const kind of itemKinds) {
      const col = getItemBorderCol(kind);
      expect(col, `kind=${kind}`).toBeTruthy();
      expect(typeof col, `kind=${kind}`).toBe('string');
    }
  });

  it('technique returns purple-ish colour', () => {
    expect(getItemBorderCol('technique')).toBe('#a36585');
  });

  it('manual returns same colour as technique', () => {
    expect(getItemBorderCol('manual')).toBe('#a36585');
  });

  it('treasure returns gold', () => {
    expect(getItemBorderCol('treasure')).toBe('gold');
  });

  it('material returns amber/gold', () => {
    expect(getItemBorderCol('material')).toBe('#d1983d');
  });

  it('clothing returns teal-ish', () => {
    expect(getItemBorderCol('clothing')).toBe('#6acacc');
  });

  it('talisman returns blue-purple', () => {
    expect(getItemBorderCol('talisman')).toBe('#5e65b8');
  });

  it('artefact returns red-orange', () => {
    expect(getItemBorderCol('artefact')).toBe('#bf432a');
  });

  it('pill, concoction, consumable all share the same colour', () => {
    const pill = getItemBorderCol('pill');
    const concoction = getItemBorderCol('concoction');
    const consumable = getItemBorderCol('consumable');
    expect(pill).toBe('#7c4c85');
    expect(concoction).toBe(pill);
    expect(consumable).toBe(pill);
  });

  it('reagent returns distinct magenta-ish colour', () => {
    expect(getItemBorderCol('reagent')).toBe('#961a5c');
  });

  it('cauldron returns green', () => {
    expect(getItemBorderCol('cauldron')).toBe('#32bf50');
  });

  it('flame returns orange', () => {
    expect(getItemBorderCol('flame')).toBe('#e36307');
  });

  it('breakthrough and pillar_shard share the same amber colour', () => {
    const bt = getItemBorderCol('breakthrough');
    const ps = getItemBorderCol('pillar_shard');
    expect(bt).toBe('#edac07');
    expect(ps).toBe(bt);
  });

  it('fruit returns green', () => {
    expect(getItemBorderCol('fruit')).toBe('#68b521');
  });

  it('recuperation returns vivid green', () => {
    expect(getItemBorderCol('recuperation')).toBe('#08d141');
  });

  it('recipe returns muted sand colour', () => {
    expect(getItemBorderCol('recipe')).toBe('#c1c29b');
  });

  it('mount returns light teal', () => {
    expect(getItemBorderCol('mount')).toBe('#a7ccbb');
  });

  it('elixir returns bright green', () => {
    expect(getItemBorderCol('elixir')).toBe('#0ea803');
  });

  it('flare returns pale yellow', () => {
    expect(getItemBorderCol('flare')).toBe('#e3e2a1');
  });

  it('action returns goldenrod', () => {
    expect(getItemBorderCol('action')).toBe('goldenrod');
  });

  it('transport_seal returns steel blue', () => {
    expect(getItemBorderCol('transport_seal')).toBe('#297eb3');
  });

  it('enchantment returns pale yellow', () => {
    expect(getItemBorderCol('enchantment')).toBe('#e8e09b');
  });

  it('mystical_key returns deep purple', () => {
    expect(getItemBorderCol('mystical_key')).toBe('#400361');
  });

  it('condensation_art returns cyan', () => {
    expect(getItemBorderCol('condensation_art')).toBe('cyan');
  });

  it('formation returns darkgray', () => {
    expect(getItemBorderCol('formation')).toBe('darkgray');
  });

  it('trophy and token both return gold', () => {
    expect(getItemBorderCol('trophy')).toBe('gold');
    expect(getItemBorderCol('token')).toBe('gold');
  });

  it('blueprint returns SteelBlue', () => {
    expect(getItemBorderCol('blueprint')).toBe('SteelBlue');
  });

  it('upgrade returns cyan', () => {
    expect(getItemBorderCol('upgrade')).toBe('cyan');
  });

  it('life_essence returns vivid lime green', () => {
    expect(getItemBorderCol('life_essence')).toBe('#32CD32');
  });

  it('device returns golden colour', () => {
    expect(getItemBorderCol('device')).toBe('#D4AF37');
  });

  it('pillar_pattern returns same amber as pillar_shard', () => {
    expect(getItemBorderCol('pillar_pattern')).toBe('#edac07');
  });
});

// ── getTechniqueBackgroundGradient ────────────────────────────────────────────

/** Minimal Technique fixture. Pass extra types to build a hybrid or origin technique. */
const makeTechnique = (
  type: TechniqueElement,
  extraTypes?: RealTechniqueElement[],
): Technique => {
  if (type === 'none') {
    // Neutral techniques may carry an origin set of 'real' types as extras; the
    // array variant disallows 'none' as an element, so we keep the primary as
    // a single 'none' only when there are no extras.
    if (!extraTypes || extraTypes.length === 0) {
      return {
        name: 'Test Technique',
        icon: 'icon',
        type: 'none',
        effects: [],
      };
    }
    return {
      name: 'Test Technique',
      icon: 'icon',
      type: extraTypes,
      effects: [],
    };
  }
  const types: RealTechniqueElement[] = [type, ...(extraTypes ?? [])];
  return {
    name: 'Test Technique',
    icon: 'icon',
    type: types.length === 1 ? types[0] : types,
    effects: [],
  };
};

const makeOriginTechnique = (): Technique => ({
  name: 'Origin Technique',
  icon: 'icon',
  type: 'origin',
  effects: [],
});

describe('getTechniqueBackgroundGradient', () => {
  it('returns the elementToColour value when there is only one type', () => {
    for (const element of techniqueElements) {
      const technique = makeTechnique(element);
      const result = getTechniqueBackgroundGradient(technique);
      expect(result, `element=${element}`).toBe(elementToColour[element]);
    }
  });

  it('returns the origin radial-gradient when type is origin', () => {
    const technique = makeOriginTechnique();
    expect(getTechniqueBackgroundGradient(technique)).toBe(
      'radial-gradient(cyan 10%, white 60%, black)',
    );
  });

  it('dual type gradient uses sorted element names (alphabetical order)', () => {
    const technique = makeTechnique('weapon', ['fist']);
    const result = getTechniqueBackgroundGradient(technique);
    const sortedTypes = ['weapon', 'fist'].sort();
    const expected = `radial-gradient(transparent 40%, black), linear-gradient(to bottom right, ${elementToColourRaw[sortedTypes[0] as keyof typeof elementToColourRaw]} 0% 50%, ${elementToColourRaw[sortedTypes[1] as keyof typeof elementToColourRaw]} 50% 100%)`;
    expect(result).toBe(expected);
  });

  it('dual type gradient is symmetric: fist+blood same as blood+fist', () => {
    const fistPrimary = makeTechnique('fist', ['blood']);
    const bloodPrimary = makeTechnique('blood', ['fist']);
    expect(getTechniqueBackgroundGradient(fistPrimary)).toBe(
      getTechniqueBackgroundGradient(bloodPrimary),
    );
  });

  it('dual type gradient includes both element colours', () => {
    const technique = makeTechnique('cloud', ['blossom']);
    const result = getTechniqueBackgroundGradient(technique);
    expect(result).toContain(elementToColourRaw['blossom']);
    expect(result).toContain(elementToColourRaw['cloud']);
  });

  it('dual type gradient contains the radial overlay prefix', () => {
    const technique = makeTechnique('fist', ['blood']);
    const result = getTechniqueBackgroundGradient(technique);
    expect(result).toContain('radial-gradient(transparent 40%, black)');
  });

  it('single-type none element returns the expected dark radial gradient', () => {
    const technique = makeTechnique('none');
    expect(getTechniqueBackgroundGradient(technique)).toBe(elementToColour['none']);
  });

  it('neutral technique with custom colour overrides the default background', () => {
    const technique = { ...makeTechnique('none'), colour: 'radial-gradient(red 50%, black)' };
    expect(getTechniqueBackgroundGradient(technique)).toBe(
      'radial-gradient(red 50%, black)',
    );
  });

  it('neutral technique with no colour falls back to the default', () => {
    const technique = { ...makeTechnique('none'), colour: undefined };
    expect(getTechniqueBackgroundGradient(technique)).toBe(elementToColour['none']);
  });

  it('custom colour on non-neutral techniques is ignored', () => {
    const technique = { ...makeTechnique('fist'), colour: 'radial-gradient(red 50%, black)' };
    expect(getTechniqueBackgroundGradient(technique)).toBe(elementToColour['fist']);
  });

  it('custom colour on neutral technique is ignored when an origin technique is set', () => {
    const technique: Technique = {
      ...makeOriginTechnique(),
      colour: 'radial-gradient(red 50%, black)',
    };
    expect(getTechniqueBackgroundGradient(technique)).toBe(
      'radial-gradient(cyan 10%, white 60%, black)',
    );
  });
});
