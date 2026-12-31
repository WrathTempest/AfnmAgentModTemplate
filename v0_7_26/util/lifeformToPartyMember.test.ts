/**
 * Tests for lifeformToPartyMember (src/util/lifeformToPartyMember.ts)
 *
 * Verifies:
 *   - Technique collection from a single lifeform (no evolution path)
 *   - Technique collection across an evolution path (multiple forms, deduplicated)
 *   - Technique collection from slotted essences (via thresholds)
 *   - Deduplication across evolution path and essences
 *   - Stance sorting: rotation (by position), opener (by position), conditional
 *   - Fallback stanceRotation when no rotation stances defined
 *   - Name from lifeform.role or 'Companion' fallback
 *   - Correct EnemyEntity fields
 *   - combatEntity receives correct stance/rotation setup
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { LifeForm } from '../types/life';
import type { StoredStance, PlayerEntity, CombatEntity } from '../types/entity';

// ---------------------------------------------------------------------------
// Mocks — hoisted by vitest
// NOTE: vi.mock factories are hoisted — inline all values, no top-level refs.
// ---------------------------------------------------------------------------

vi.mock('../data/life/forms/forms', () => ({
  lifeformMap: {
    formA: {
      techniques: [
        { name: 'Strike', icon: '', type: 'none', effects: [] },
        { name: 'Dodge', icon: '', type: 'none', effects: [] },
      ],
      buffs: [
        {
          name: 'BuffA',
          flag: 'BuffA',
          stats: {},
          canStack: false,
          stacks: 1,
          duration: -1,
          icon: '',
          tooltip: '',
          effects: [],
          kind: 'buff',
        },
      ],
      realm: 'mundane',
      realmProgress: 'Early',
      role: 'Fighter',
      image: 'imgA',
    },
    formB: {
      techniques: [
        { name: 'Slash', icon: '', type: 'none', effects: [] },
        { name: 'Dodge', icon: '', type: 'none', effects: [] }, // Dodge is duplicate
      ],
      buffs: [
        {
          name: 'BuffB',
          flag: 'BuffB',
          stats: {},
          canStack: false,
          stacks: 1,
          duration: -1,
          icon: '',
          tooltip: '',
          effects: [],
          kind: 'buff',
        },
      ],
      realm: 'bodyForging',
      realmProgress: 'Early',
      role: 'Warrior',
      image: 'imgB',
    },
    formC: {
      techniques: [{ name: 'Kick', icon: '', type: 'none', effects: [] }],
      buffs: [],
      realm: 'mundane',
      realmProgress: 'Early',
      role: 'Brawler',
      image: 'imgC',
    },
    noRole: {
      techniques: [],
      buffs: [],
      realm: 'mundane',
      realmProgress: 'Early',
      // role intentionally absent
      image: 'imgNR',
    },
  },
}));

vi.mock('../data/life/essence/essences', () => ({
  essences: [
    {
      name: 'FireEssence',
      kind: 'life_essence',
      thresholds: [
        {
          level: 1,
          buffs: [],
          techniques: [{ name: 'Fireball', icon: '', type: 'none', effects: [] }],
        },
        {
          level: 2,
          buffs: [],
          techniques: [
            { name: 'Flame Burst', icon: '', type: 'none', effects: [] },
            { name: 'Strike', icon: '', type: 'none', effects: [] }, // Strike is dup
          ],
        },
      ],
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'common',
      realm: 'mundane',
    },
    {
      name: 'EmptyEssence',
      kind: 'life_essence',
      // no thresholds
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'common',
      realm: 'mundane',
    },
  ],
}));

vi.mock('./createLifeformCombatEntity', () => ({
  createLifeformCombatEntity: vi.fn(() => ({
    entityType: 'Player',
    name: 'MockEntity',
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: {},
    stance: { name: 'Default', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    effectTracking: {},
    renderScale: 1,
  })),
}));

vi.mock('./createLifeformBaseStats', () => ({
  createLifeformBaseStats: vi.fn(() => ({
    eyes: 10,
    meridians: 10,
    dantian: 10,
    muscles: 10,
    digestion: 10,
    flesh: 10,
  })),
}));

vi.mock('./storedRuleUtils', () => ({
  conditionFromStoredRule: vi.fn((_rule) => 'hp<30'),
}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import { lifeformToPartyMember } from './lifeformToPartyMember';
import { createLifeformCombatEntity } from './createLifeformCombatEntity';

// ---------------------------------------------------------------------------
// Helpers (defined after mocks — safe to use top-level consts here)
// ---------------------------------------------------------------------------

const makeTechnique = (name: string) => ({ name, icon: '', type: 'none' as const, effects: [] });

const basePlayer: PlayerEntity = {
  realm: 'bodyForging',
  realmProgress: 'Middle',
} as unknown as PlayerEntity;

const makeLifeform = (overrides: Partial<LifeForm> = {}): LifeForm =>
  ({
    species: 'testSpecies',
    role: 'Guardian',
    image: 'imgLifeform',
    realm: 'mundane',
    realmProgress: 'Early',
    techniques: [makeTechnique('Strike'), makeTechnique('Dodge')],
    buffs: [],
    ...overrides,
  }) as LifeForm;

const makeStoredStance = (
  name: string,
  techniques: string[] = [],
  stanceRule?: StoredStance['stanceRule'],
): StoredStance => ({
  name,
  techniques,
  stanceRule,
});

beforeEach(() => {
  vi.mocked(createLifeformCombatEntity).mockReturnValue({
    entityType: 'Player',
    name: 'MockEntity',
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: {} as CombatEntity['stats'],
    stance: { name: 'Default', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    effectTracking: {},
    renderScale: 1,
  });
});

// ---------------------------------------------------------------------------
// Technique collection — no evolution path
// ---------------------------------------------------------------------------

describe('lifeformToPartyMember — techniques without evolution path', () => {
  it('uses lifeform.techniques directly when no evolutionPath provided', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Strike', 'Dodge'])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames).toContain('Strike');
    expect(techNames).toContain('Dodge');
  });

  it('replaces unknown technique names with the wait (skip) technique', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Strike', 'UnknownTech'])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames).toContain('Strike');
    expect(techNames).not.toContain('UnknownTech');
    expect(techNames).toContain('Wait');
    // Slot count is preserved so combat can still iterate over the stance.
    expect(result.stances[0].techniques).toHaveLength(2);
  });

  it('returns wait techniques when stance has no matching techniques', () => {
    const lifeform = makeLifeform({ techniques: [] });
    const stances = [makeStoredStance('Main', ['Strike'])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    // The unknown technique becomes a wait/skip slot so the stance is preserved.
    expect(result.stances[0].techniques).toHaveLength(1);
    expect(result.stances[0].techniques[0].name).toBe('Wait');
  });
});

// ---------------------------------------------------------------------------
// Technique collection — with evolution path
// ---------------------------------------------------------------------------

describe('lifeformToPartyMember — techniques with evolution path', () => {
  it('collects techniques from evolution path forms', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Strike', 'Slash'])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer, ['formA', 'formB']);
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames).toContain('Strike'); // formA
    expect(techNames).toContain('Slash'); // formB
  });

  it('deduplicates techniques across evolution path forms', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Dodge'])];
    // Both formA and formB have Dodge — should appear once
    const result = lifeformToPartyMember(lifeform, stances, basePlayer, ['formA', 'formB']);
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames.filter((n) => n === 'Dodge')).toHaveLength(1);
  });

  it('ignores unknown form names in evolution path', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Strike'])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer, ['formA', 'unknownForm']);
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames).toContain('Strike');
  });

  it('handles empty evolution path', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Strike'])];
    // With empty evolutionPath, getAllTechniques returns [] → Strike is not
    // resolvable and is replaced by the wait (skip) technique so the stance
    // slot count is preserved.
    const result = lifeformToPartyMember(lifeform, stances, basePlayer, []);
    expect(result.stances[0].techniques).toHaveLength(1);
    expect(result.stances[0].techniques[0].name).toBe('Wait');
  });
});

// ---------------------------------------------------------------------------
// Technique collection — slotted essences
// ---------------------------------------------------------------------------

describe('lifeformToPartyMember — techniques from essences', () => {
  it('collects techniques from slotted essence thresholds', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Fireball', 'Flame Burst'])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer, [], { FireEssence: 3 });
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames).toContain('Fireball');
    expect(techNames).toContain('Flame Burst');
  });

  it('deduplicates techniques across evolution path and essences', () => {
    const lifeform = makeLifeform();
    // formA has Strike; FireEssence threshold 2 also has Strike
    const stances = [makeStoredStance('Main', ['Strike'])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer, ['formA'], { FireEssence: 3 });
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames.filter((n) => n === 'Strike')).toHaveLength(1);
  });

  it('handles essence with no thresholds', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Strike'])];
    const result = lifeformToPartyMember(
      lifeform,
      stances,
      basePlayer,
      ['formA'],
      { EmptyEssence: 3 },
    );
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames).toContain('Strike'); // from formA
  });

  it('handles unknown essence name silently', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Main', ['Strike'])];
    const result = lifeformToPartyMember(
      lifeform,
      stances,
      basePlayer,
      ['formA'],
      { NoSuchEssence: 3 },
    );
    const techNames = result.stances[0].techniques.map((t) => t.name);
    expect(techNames).toContain('Strike');
  });
});

// ---------------------------------------------------------------------------
// Stance sorting and rotation
// ---------------------------------------------------------------------------

describe('lifeformToPartyMember — stance rotation', () => {
  it('builds stanceRotation from rotation stances sorted by position', () => {
    const lifeform = makeLifeform();
    const stances = [
      makeStoredStance('RotC', [], { kind: 'rotation', position: 3 }),
      makeStoredStance('RotA', [], { kind: 'rotation', position: 1 }),
      makeStoredStance('RotB', [], { kind: 'rotation', position: 2 }),
    ];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    const rotNames = result.stanceRotation.map((r) => (r as { stance: string }).stance);
    expect(rotNames).toEqual(['RotA', 'RotB', 'RotC']);
  });

  it('falls back to all stances when no rotation stances defined', () => {
    const lifeform = makeLifeform();
    const stances = [makeStoredStance('Alpha', []), makeStoredStance('Beta', [])];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    const rotNames = result.stanceRotation.map((r) => (r as { stance: string }).stance);
    expect(rotNames).toEqual(['Alpha', 'Beta']);
  });

  it('rotation stances only used (not all stances) when rotation stances exist', () => {
    const lifeform = makeLifeform();
    const stances = [
      makeStoredStance('Rot1', [], { kind: 'rotation', position: 0 }),
      makeStoredStance('NoRule', []),
    ];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    const rotNames = result.stanceRotation.map((r) => (r as { stance: string }).stance);
    expect(rotNames).toEqual(['Rot1']);
  });

  it('opener stances go to rotationOverrides sorted by position with condition "1"', () => {
    const lifeform = makeLifeform();
    const stances = [
      makeStoredStance('Op2', [], { kind: 'opener', position: 2 }),
      makeStoredStance('Op1', [], { kind: 'opener', position: 1 }),
    ];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    const overrides = result.rotationOverrides ?? [];
    const names = overrides.map((r) => (r as { stance: string }).stance);
    expect(names).toEqual(['Op1', 'Op2']);
    overrides.forEach((r) => {
      expect((r as { condition?: string }).condition).toBe('1');
    });
  });

  it('conditional stances go to rotationOverrides with repeatable=true', () => {
    const lifeform = makeLifeform();
    const stances = [
      makeStoredStance('Cond1', [], {
        kind: 'conditional',
        condition: 'hp',
        check: '<',
        value: 30,
      }),
    ];
    const result = lifeformToPartyMember(lifeform, stances, basePlayer);
    const overrides = result.rotationOverrides ?? [];
    expect(overrides).toHaveLength(1);
    expect((overrides[0] as { repeatable?: boolean }).repeatable).toBe(true);
    expect((overrides[0] as { condition?: string }).condition).toBe('hp<30');
  });

  it('handles empty stances array', () => {
    const lifeform = makeLifeform();
    const result = lifeformToPartyMember(lifeform, [], basePlayer);
    expect(result.stances).toHaveLength(0);
    expect(result.stanceRotation).toHaveLength(0);
    expect(result.rotationOverrides).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Name and EnemyEntity fields
// ---------------------------------------------------------------------------

describe('lifeformToPartyMember — name and returned EnemyEntity', () => {
  it('uses lifeform.role as name', () => {
    const lifeform = makeLifeform({ role: 'Guardian' });
    const result = lifeformToPartyMember(lifeform, [], basePlayer);
    expect(result.name).toBe('Guardian');
  });

  it('uses Companion as fallback when role is absent', () => {
    const lifeform = makeLifeform({ role: undefined });
    const result = lifeformToPartyMember(lifeform, [], basePlayer);
    expect(result.name).toBe('Companion');
  });

  it('sets image from lifeform', () => {
    const lifeform = makeLifeform({ image: 'myImage' });
    const result = lifeformToPartyMember(lifeform, [], basePlayer);
    expect(result.image).toBe('myImage');
  });

  it('sets realm from lifeform', () => {
    const lifeform = makeLifeform({ realm: 'bodyForging' });
    const result = lifeformToPartyMember(lifeform, [], basePlayer);
    expect(result.realm).toBe('bodyForging');
  });

  it('sets hideFromCompendium to true', () => {
    const result = lifeformToPartyMember(makeLifeform(), [], basePlayer);
    expect(result.hideFromCompendium).toBe(true);
  });

  it('sets drops to empty array', () => {
    const result = lifeformToPartyMember(makeLifeform(), [], basePlayer);
    expect(result.drops).toEqual([]);
  });

  it('sets difficulty and battleLength to medium', () => {
    const result = lifeformToPartyMember(makeLifeform(), [], basePlayer);
    expect(result.difficulty).toBe('medium');
    expect(result.battleLength).toBe('medium');
  });

  it('calls createLifeformCombatEntity with player realm and realmProgress', () => {
    lifeformToPartyMember(makeLifeform(), [], basePlayer);
    // Signature gained `upgrades` and `battlesense` trailing optionals; both undefined here.
    expect(createLifeformCombatEntity).toHaveBeenCalledWith(
      expect.any(Object),
      expect.any(Object),
      'bodyForging',
      'Middle',
      undefined,
      undefined,
      undefined,
      undefined,
    );
  });

  it('passes evolutionPath and assignedTiers to createLifeformCombatEntity', () => {
    lifeformToPartyMember(makeLifeform(), [], basePlayer, ['formA', 'formB'], { FireEssence: 2 });
    expect(createLifeformCombatEntity).toHaveBeenCalledWith(
      expect.any(Object),
      expect.any(Object),
      'bodyForging',
      'Middle',
      ['formA', 'formB'],
      { FireEssence: 2 },
      undefined,
      undefined,
    );
  });
});
