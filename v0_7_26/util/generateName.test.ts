import { describe, it, expect } from 'vitest';
import { generateLifeformName, generateName, type WordPool } from './generateName';
import {
  generateCraftingLoadoutName,
  generateEquipmentLoadoutName,
  generateGardenLayoutName,
  generatePillarLayoutName,
} from './generateLoadoutName';
import { tr } from './translation';

describe('generateLifeformName', () => {
  it('combines first part of primary with second part of secondary species', () => {
    // From code comments: Splitgui + Fateling = Split + ling = Splitling
    expect(generateLifeformName('Splitgui', 'Fateling')).toBe('Splitling');
  });

  it('handles Inkubi + Splitgui = Inkgui', () => {
    // From code comments: Inkubi + Splitgui = Ink + gui = Inkgui
    expect(generateLifeformName('Inkubi', 'Splitgui')).toBe('Inkgui');
  });

  it('handles Dreamhuan + Splitgui = Dreamgui', () => {
    // From code comments: Dreamhuan + Splitgui = Dream + gui = Dreamgui
    expect(generateLifeformName('Dreamhuan', 'Splitgui')).toBe('Dreamgui');
  });

  it('returns secondary species when primary is empty', () => {
    expect(generateLifeformName('', 'Fateling')).toBe('Fateling');
  });

  it('returns primary species when secondary is empty', () => {
    expect(generateLifeformName('Splitgui', '')).toBe('Splitgui');
  });

  it('returns "Unknown" when both are empty', () => {
    expect(generateLifeformName('', '')).toBe('Unknown');
  });

  it('capitalizes the first letter of the result', () => {
    const result = generateLifeformName('Splitgui', 'Fateling');
    expect(result[0]).toBe(result[0].toUpperCase());
  });

  it('is deterministic — same inputs give same output', () => {
    expect(generateLifeformName('Inkubi', 'Dreamhuan')).toBe(
      generateLifeformName('Inkubi', 'Dreamhuan'),
    );
  });
});

describe('generateCraftingLoadoutName', () => {
  it('returns a deterministic string for the same action list', () => {
    const a = generateCraftingLoadoutName(['fuse', 'refine']);
    const b = generateCraftingLoadoutName(['fuse', 'refine']);
    expect(a).toBe(b);
  });

  it('is order-independent (sorts actions)', () => {
    const a = generateCraftingLoadoutName(['fuse', 'refine']);
    const b = generateCraftingLoadoutName(['refine', 'fuse']);
    expect(a).toBe(b);
  });

  it('returns a non-empty string', () => {
    const result = generateCraftingLoadoutName(['stabilize', 'purify', 'blend']);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('different action lists produce different names', () => {
    const a = generateCraftingLoadoutName(['fuse']);
    const b = generateCraftingLoadoutName(['refine']);
    expect(a).not.toBe(b);
  });
});

describe('generateEquipmentLoadoutName', () => {
  it('returns "Empty Loadout" when equipment is undefined', () => {
    expect(generateEquipmentLoadoutName(undefined)).toBe('Empty Loadout');
  });

  it('returns "Empty Loadout" when equipment has no items', () => {
    expect(generateEquipmentLoadoutName({})).toBe('Empty Loadout');
  });

  it('returns a deterministic string for the same equipment', () => {
    const equipment = {
      clothing: { name: 'Silk Robe' },
      talismans: [{ name: 'Jade Pendant' }],
    };
    const a = generateEquipmentLoadoutName(equipment);
    const b = generateEquipmentLoadoutName(equipment);
    expect(a).toBe(b);
  });

  it('uses all equipment fields', () => {
    const equipment = {
      clothing: { name: 'Iron Vest' },
      talismans: [{ name: 'Lucky Charm' }, undefined],
      artefacts: [{ name: 'Arcane Orb' }],
      mount: { name: 'Swift Horse' },
      cauldron: { name: 'Bronze Cauldron' },
      flame: { name: 'Spirit Flame' },
    };
    const result = generateEquipmentLoadoutName(equipment);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('skips undefined talisman and artefact slots', () => {
    const withUndefined = generateEquipmentLoadoutName({ talismans: [undefined, { name: 'Gem' }] });
    const withoutUndefined = generateEquipmentLoadoutName({ talismans: [{ name: 'Gem' }] });
    expect(withUndefined).toBe(withoutUndefined);
  });
});

describe('generateGardenLayoutName', () => {
  it('returns "Empty Garden" for an empty layout', () => {
    expect(generateGardenLayoutName([])).toBe('Empty Garden');
  });

  it('returns "Empty Garden" for layout with no crops or devices', () => {
    const layout = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ];
    expect(generateGardenLayoutName(layout)).toBe('Empty Garden');
  });

  it('returns a deterministic string for the same layout', () => {
    const layout = [
      { x: 0, y: 0, cropItemName: 'Spirit Herb' },
      { x: 1, y: 0, device: { name: 'Water Wheel' } },
    ];
    const a = generateGardenLayoutName(layout);
    const b = generateGardenLayoutName(layout);
    expect(a).toBe(b);
  });

  it('deduplicates items for name generation', () => {
    // Same crop repeated should produce same result as one instance
    const layoutDuplicate = [
      { x: 0, y: 0, cropItemName: 'Spirit Herb' },
      { x: 1, y: 0, cropItemName: 'Spirit Herb' },
    ];
    const layoutSingle = [{ x: 0, y: 0, cropItemName: 'Spirit Herb' }];
    expect(generateGardenLayoutName(layoutDuplicate)).toBe(generateGardenLayoutName(layoutSingle));
  });
});

describe('generatePillarLayoutName', () => {
  it('returns "Empty Pillar (stability)" when shard list is empty', () => {
    expect(generatePillarLayoutName([], 75)).toBe('Empty Pillar (75)');
  });

  it('appends the stability value to the name', () => {
    const result = generatePillarLayoutName(['Earth Shard'], 80);
    expect(result).toContain('(80)');
  });

  it('is deterministic for the same inputs', () => {
    const a = generatePillarLayoutName(['Fire Shard', 'Water Shard'], 60);
    const b = generatePillarLayoutName(['Fire Shard', 'Water Shard'], 60);
    expect(a).toBe(b);
  });

  it('deduplicates shard names', () => {
    const dup = generatePillarLayoutName(['Fire Shard', 'Fire Shard'], 50);
    const single = generatePillarLayoutName(['Fire Shard'], 50);
    expect(dup).toBe(single);
  });
});

describe('generateName participle formation', () => {
  const weaponLikePool: WordPool = {
    verbs: [tr('create')],
    nouns: [tr('staff')],
    adjectives: [],
  };

  const bugSeed = ['n90'];

  it('forms "creating" (drops trailing e) for the {verb}ing pattern', () => {
    const result = generateName(bugSeed, weaponLikePool, 'complex');
    expect(result).toBe('The Creating Staff');
  });
});
