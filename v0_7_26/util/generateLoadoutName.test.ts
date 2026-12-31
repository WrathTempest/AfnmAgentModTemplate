import { describe, it, expect } from 'vitest';
import {
  generateAutoUseLoadoutName,
  generateCraftingLoadoutName,
  generateEquipmentLoadoutName,
  generateGardenLayoutName,
  generatePillarLayoutName,
} from './generateLoadoutName';

// ── generateCraftingLoadoutName ──────────────────────────────────────────────

describe('generateCraftingLoadoutName', () => {
  it('returns a non-empty string', () => {
    const result = generateCraftingLoadoutName(['refine', 'purify']);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('is deterministic for the same input', () => {
    const a = generateCraftingLoadoutName(['refine', 'purify', 'temper']);
    const b = generateCraftingLoadoutName(['refine', 'purify', 'temper']);
    expect(a).toBe(b);
  });

  it('is order-independent (actions are sorted internally)', () => {
    const a = generateCraftingLoadoutName(['refine', 'purify']);
    const b = generateCraftingLoadoutName(['purify', 'refine']);
    expect(a).toBe(b);
  });

  it('produces different names for different action sets', () => {
    const a = generateCraftingLoadoutName(['refine']);
    const b = generateCraftingLoadoutName(['forge']);
    expect(a).not.toBe(b);
  });

  it('works with a single action', () => {
    const result = generateCraftingLoadoutName(['brew']);
    expect(result.length).toBeGreaterThan(0);
  });

  it('works with an empty array', () => {
    const result = generateCraftingLoadoutName([]);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('produces different names for different numbers of actions', () => {
    const one = generateCraftingLoadoutName(['refine']);
    const two = generateCraftingLoadoutName(['refine', 'purify']);
    expect(one).not.toBe(two);
  });
});

// ── generateEquipmentLoadoutName ─────────────────────────────────────────────

describe('generateEquipmentLoadoutName', () => {
  it('returns "Empty Loadout" when called with no argument', () => {
    expect(generateEquipmentLoadoutName()).toBe('Empty Loadout');
  });

  it('returns "Empty Loadout" when equipment is undefined', () => {
    expect(generateEquipmentLoadoutName(undefined)).toBe('Empty Loadout');
  });

  it('returns "Empty Loadout" when equipment is empty object', () => {
    expect(generateEquipmentLoadoutName({})).toBe('Empty Loadout');
  });

  it('returns "Empty Loadout" when only undefined talismans are present', () => {
    expect(generateEquipmentLoadoutName({ talismans: [undefined, undefined] })).toBe(
      'Empty Loadout',
    );
  });

  it('returns a non-empty string when clothing is set', () => {
    const result = generateEquipmentLoadoutName({ clothing: { name: 'silkRobe' } });
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).not.toBe('Empty Loadout');
  });

  it('is deterministic for the same equipment', () => {
    const eq = { clothing: { name: 'silkRobe' }, talismans: [{ name: 'goldTalisman' }] };
    const a = generateEquipmentLoadoutName(eq);
    const b = generateEquipmentLoadoutName(eq);
    expect(a).toBe(b);
  });

  it('produces different names for different equipment sets', () => {
    const a = generateEquipmentLoadoutName({ clothing: { name: 'silkRobe' } });
    const b = generateEquipmentLoadoutName({ clothing: { name: 'ironArmour' } });
    expect(a).not.toBe(b);
  });

  it('includes clothing in name generation', () => {
    const withClothing = generateEquipmentLoadoutName({ clothing: { name: 'silkRobe' } });
    const withDifferentClothing = generateEquipmentLoadoutName({
      clothing: { name: 'dragonRobe' },
    });
    expect(withClothing).not.toBe(withDifferentClothing);
  });

  it('ignores undefined talisman slots', () => {
    const a = generateEquipmentLoadoutName({ talismans: [{ name: 'jade' }] });
    const b = generateEquipmentLoadoutName({ talismans: [{ name: 'jade' }, undefined] });
    expect(a).toBe(b);
  });

  it('ignores undefined artefact slots', () => {
    const a = generateEquipmentLoadoutName({ artefacts: [{ name: 'orb' }] });
    const b = generateEquipmentLoadoutName({ artefacts: [{ name: 'orb' }, undefined] });
    expect(a).toBe(b);
  });

  it('includes mount, cauldron, and flame in name generation', () => {
    const withMount = generateEquipmentLoadoutName({ mount: { name: 'cloudHorse' } });
    const withCauldron = generateEquipmentLoadoutName({ cauldron: { name: 'jadeCauldron' } });
    const withFlame = generateEquipmentLoadoutName({ flame: { name: 'dragonFlame' } });
    // Each should produce a non-empty, non-default name
    expect(withMount).not.toBe('Empty Loadout');
    expect(withCauldron).not.toBe('Empty Loadout');
    expect(withFlame).not.toBe('Empty Loadout');
    // Each should be different from the others
    expect(withMount).not.toBe(withCauldron);
    expect(withMount).not.toBe(withFlame);
  });

  it('is order-independent for talismans sorted internally', () => {
    // generateEquipmentLoadoutName sorts itemNames
    const a = generateEquipmentLoadoutName({
      talismans: [{ name: 'goldTalisman' }, { name: 'jadeTalisman' }],
    });
    const b = generateEquipmentLoadoutName({
      talismans: [{ name: 'jadeTalisman' }, { name: 'goldTalisman' }],
    });
    // They should be the same because itemNames.sort() is called
    expect(a).toBe(b);
  });

  it('excludes tier markers from generated loadout names (issue #10383)', () => {
    const withTiers = generateEquipmentLoadoutName({
      talismans: [{ name: 'A (VI)' }, { name: 'B (VI)' }],
    });
    expect(withTiers).not.toContain('(VI)');

    const withRomanFour = generateEquipmentLoadoutName({
      talismans: [{ name: 'X (IV)' }, { name: 'Y (IV)' }],
    });
    expect(withRomanFour).not.toContain('(IV)');
  });
});

// ── generateGardenLayoutName ─────────────────────────────────────────────────

describe('generateGardenLayoutName', () => {
  it('returns "Empty Garden" when layout is empty', () => {
    expect(generateGardenLayoutName([])).toBe('Empty Garden');
  });

  it('returns "Empty Garden" when no tiles have crops or devices', () => {
    const layout = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ];
    expect(generateGardenLayoutName(layout)).toBe('Empty Garden');
  });

  it('returns a non-empty string when tiles have crops', () => {
    const layout = [{ x: 0, y: 0, cropItemName: 'jadeGrass' }];
    const result = generateGardenLayoutName(layout);
    expect(result.length).toBeGreaterThan(0);
    expect(result).not.toBe('Empty Garden');
  });

  it('is deterministic for the same layout', () => {
    const layout = [
      { x: 0, y: 0, cropItemName: 'jadeGrass' },
      { x: 1, y: 0, cropItemName: 'spiritFern' },
    ];
    expect(generateGardenLayoutName(layout)).toBe(generateGardenLayoutName(layout));
  });

  it('deduplicates crop names', () => {
    const layoutDupe = [
      { x: 0, y: 0, cropItemName: 'jadeGrass' },
      { x: 1, y: 0, cropItemName: 'jadeGrass' },
    ];
    const layoutSingle = [{ x: 0, y: 0, cropItemName: 'jadeGrass' }];
    expect(generateGardenLayoutName(layoutDupe)).toBe(generateGardenLayoutName(layoutSingle));
  });

  it('deduplicates device names', () => {
    const layoutDupe = [
      { x: 0, y: 0, device: { name: 'wateringDevice' } },
      { x: 1, y: 0, device: { name: 'wateringDevice' } },
    ];
    const layoutSingle = [{ x: 0, y: 0, device: { name: 'wateringDevice' } }];
    expect(generateGardenLayoutName(layoutDupe)).toBe(generateGardenLayoutName(layoutSingle));
  });

  it('produces different names for different crops', () => {
    const a = generateGardenLayoutName([{ x: 0, y: 0, cropItemName: 'jadeGrass' }]);
    const b = generateGardenLayoutName([{ x: 0, y: 0, cropItemName: 'spiritFern' }]);
    expect(a).not.toBe(b);
  });

  it('includes device names in name generation', () => {
    const withDevice = generateGardenLayoutName([{ x: 0, y: 0, device: { name: 'irrigator' } }]);
    expect(withDevice).not.toBe('Empty Garden');
  });

  it('handles tiles with both crop and device', () => {
    const layout = [{ x: 0, y: 0, cropItemName: 'jadeGrass', device: { name: 'irrigator' } }];
    const result = generateGardenLayoutName(layout);
    expect(result).not.toBe('Empty Garden');
    expect(typeof result).toBe('string');
  });

  it('x,y coordinates do not affect name generation', () => {
    const a = generateGardenLayoutName([{ x: 0, y: 0, cropItemName: 'jadeGrass' }]);
    const b = generateGardenLayoutName([{ x: 5, y: 3, cropItemName: 'jadeGrass' }]);
    expect(a).toBe(b);
  });
});

// ── generateAutoUseLoadoutName ───────────────────────────────────────────────

describe('generateAutoUseLoadoutName', () => {
  it('returns "Empty Loadout" when slots is empty', () => {
    expect(generateAutoUseLoadoutName([])).toBe('Empty Loadout');
  });

  it('returns a deterministic string for the same item list', () => {
    const slots = [{ item: 'Bolstering Reagent (VI)' }];
    const a = generateAutoUseLoadoutName(slots);
    const b = generateAutoUseLoadoutName(slots);
    expect(a).toBe(b);
  });

  it('returns a non-empty string for items', () => {
    const result = generateAutoUseLoadoutName([{ item: 'Bolstering Reagent (VI)' }]);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  // Regression test for issue #8752. The autonamer used to lowercase the
  // "(VI)" tier marker to "(vi)" because parenthesised tokens were passed
  // through the generic `word.toLowerCase()` path and `capitalizeFirstLetter`
  // does not touch non-letter characters, so the noun pool ended up holding
  // "(vi)" which is what the player sees in the loadout title.
  it('preserves uppercase Roman numeral tier markers from item names (issue #8752)', () => {
    const slots = [
      { item: 'Bolstering Reagent (VI)' },
      { item: 'Fate Snatching Reagent (VI)' },
      { item: 'Focusing Reagent (VI)' },
      { item: 'Blessed Reagent (VI)' },
    ];
    const result = generateAutoUseLoadoutName(slots);
    expect(result).not.toContain('(vi)');
    // The tier token, if it appears at all in the output, must remain uppercase.
    expect(result).not.toMatch(/\bvi\b/);
  });
});

// ── generatePillarLayoutName ─────────────────────────────────────────────────

describe('generatePillarLayoutName', () => {
  it('returns "Empty Pillar ({stability})" when no shards provided', () => {
    expect(generatePillarLayoutName([], 5)).toBe('Empty Pillar (5)');
    expect(generatePillarLayoutName([], 0)).toBe('Empty Pillar (0)');
    expect(generatePillarLayoutName([], 100)).toBe('Empty Pillar (100)');
  });

  it('includes stability in the output name', () => {
    const result = generatePillarLayoutName(['fireShard'], 42);
    expect(result).toContain('(42)');
  });

  it('is deterministic for the same shards and stability', () => {
    const a = generatePillarLayoutName(['fireShard', 'waterShard'], 10);
    const b = generatePillarLayoutName(['fireShard', 'waterShard'], 10);
    expect(a).toBe(b);
  });

  it('produces different names for different shard sets', () => {
    const a = generatePillarLayoutName(['fireShard'], 10);
    const b = generatePillarLayoutName(['waterShard'], 10);
    expect(a).not.toBe(b);
  });

  it('deduplicates shard names', () => {
    const withDupes = generatePillarLayoutName(['fireShard', 'fireShard'], 10);
    const single = generatePillarLayoutName(['fireShard'], 10);
    expect(withDupes).toBe(single);
  });

  it('is order-independent (shards are sorted internally)', () => {
    const a = generatePillarLayoutName(['fireShard', 'waterShard'], 10);
    const b = generatePillarLayoutName(['waterShard', 'fireShard'], 10);
    expect(a).toBe(b);
  });

  it('different stability produces different names (for same shards)', () => {
    const a = generatePillarLayoutName(['fireShard'], 5);
    const b = generatePillarLayoutName(['fireShard'], 20);
    // Different stability values produce different final strings
    expect(a).not.toBe(b);
  });

  it('returns a non-empty string when shards are provided', () => {
    const result = generatePillarLayoutName(['fireShard'], 10);
    expect(result.length).toBeGreaterThan(0);
    expect(result).not.toBe('Empty Pillar (10)');
  });

  it('format ends with " ({stability})"', () => {
    const result = generatePillarLayoutName(['fireShard', 'earthShard'], 15);
    expect(result).toMatch(/\(15\)$/);
  });
});
