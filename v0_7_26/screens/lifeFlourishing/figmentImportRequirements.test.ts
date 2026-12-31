/**
 * Tests for computeFigmentImportRequirements
 * (src/screens/lifeFlourishing/figmentImportRequirements.ts)
 *
 * Verifies:
 *   - Lifeform rows reflect the player unlock state for primary/secondary.
 *   - Tier rows are sourced exclusively from the figment's `assignedTiers`.
 *     The species' own `unlockCost` is never read for gating (see issue
 *     #8586). That cost is the price the player already paid to unlock the
 *     species, so it must not be a gate on importing figments that use the
 *     species.
 *   - Tier rows are marked locked when the player has fewer tiers unlocked
 *     than the figment requires.
 *   - Technique rows are populated from every non-empty technique slot across
 *     all stances of the figment and reflect whether the technique exists.
 */

import { describe, it, expect, vi } from 'vitest';
import type { StoredFigment } from '../../types/breakthrough';

// ---------------------------------------------------------------------------
// Mocks (hoisted by vitest before module imports).
// NOTE: vi.mock factories cannot reference top-level variables (they are hoisted).
//       All values must be inlined directly.
// ---------------------------------------------------------------------------

vi.mock('../../data/life/forms/forms', () => ({
  lifeformMap: {
    // formA and formB carry unlockCost entries that earlier iterations of
    // this dialog mistakenly aggregated as tier requirements. They are kept
    // here so a regression that re-introduces that aggregation would fail
    // the `omits tier rows for a figment without assignedTiers` test below;
    // that test asserts the species' unlockCost produces NO rows.
    formA: {
      species: 'formA',
      unlockCost: [
        { essence: 'Scar Essence', amount: 18 },
        { essence: 'Breath Essence', amount: 18 },
      ],
      techniques: [],
      buffs: [],
      realm: 'mundane',
      role: 'Fighter',
      image: 'imgA',
    },
    formB: {
      species: 'formB',
      unlockCost: [{ essence: 'Sorrow Essence', amount: 9 }],
      techniques: [],
      buffs: [],
      realm: 'mundane',
      role: 'Warrior',
      image: 'imgB',
    },
  },
}));

vi.mock('../../data/techniques/techniques', () => ({
  techniqueMap: {
    'Bind Dreams': { name: 'Bind Dreams' },
    'Spiral of Suffering': { name: 'Spiral of Suffering' },
  },
}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import { computeFigmentImportRequirements } from './figmentImportRequirements';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeFigment = (overrides: Partial<StoredFigment> = {}): StoredFigment => ({
  id: 'test-figment',
  primarySpecies: 'formA',
  secondarySpecies: 'formB',
  stances: [],
  ...overrides,
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('computeFigmentImportRequirements', () => {
  it('returns lifeform rows for primary and secondary species with their unlock state', () => {
    const figment = makeFigment();

    const unlocked = computeFigmentImportRequirements(figment, ['formA', 'formB'], {});
    expect(unlocked.lifeformRows).toEqual([
      { label: 'formA', unlocked: true },
      { label: 'formB', unlocked: true },
    ]);

    const partial = computeFigmentImportRequirements(figment, ['formA'], {});
    expect(partial.lifeformRows).toEqual([
      { label: 'formA', unlocked: true },
      { label: 'formB', unlocked: false },
    ]);
  });

  it('returns technique rows for every non-empty technique across all stances', () => {
    const figment = makeFigment({
      stances: [
        { name: 'S1', techniques: ['Bind Dreams', '', 'Spiral of Suffering'] },
        { name: 'S2', techniques: ['', 'Bind Dreams'] }, // duplicate, should be deduped
      ],
    });

    const result = computeFigmentImportRequirements(figment, ['formA', 'formB'], {});

    expect(result.techniqueRows).toEqual([
      { name: 'Bind Dreams', known: true },
      { name: 'Spiral of Suffering', known: true },
    ]);
  });

  it('marks techniques as unknown when they are not in techniqueMap', () => {
    const figment = makeFigment({
      stances: [{ name: 'S1', techniques: ['Bind Dreams', 'Unknown Technique'] }],
    });

    const result = computeFigmentImportRequirements(figment, ['formA', 'formB'], {});

    expect(result.techniqueRows).toEqual([
      { name: 'Bind Dreams', known: true },
      { name: 'Unknown Technique', known: false },
    ]);
  });

  it('omits lifeform rows when species are not specified', () => {
    const figment = makeFigment({ primarySpecies: undefined, secondarySpecies: undefined });

    const result = computeFigmentImportRequirements(figment, [], {});

    expect(result.lifeformRows).toEqual([]);
    expect(result.tierRows).toEqual([]);
  });

  it('omits tier rows for a figment without assignedTiers, even when species unlockCost implies tiers', () => {
    // Regression guard for issue #8586. formA's unlockCost implies Scar Tier 2
    // and Breath Tier 2, formB's implies Sorrow Tier 1. None of those should
    // appear in tierRows when the figment does not carry assignedTiers; the
    // species' unlockCost is the price the player already paid and is
    // irrelevant for gating import.
    const figment = makeFigment();

    const result = computeFigmentImportRequirements(figment, ['formA', 'formB'], {});

    expect(result.tierRows).toEqual([]);
  });

  it('uses the figment assignedTiers as the per-essence tier requirement, not the species unlockCost', () => {
    // Bug #8586: importing a figment file showed requirements based on the
    // species' unlockCost (e.g. Breath/Scar tier from the immutableCitadel
    // unlockCost and Growth tier from the enlightened unlockCost) instead of
    // the figment's assignedTiers. The exporting player already had the
    // assigned tiers unlocked (they made the figment) but the species
    // unlockCost tiers forced them to "unlock" essences the figment did not
    // even use.
    // Reproduces: Steadubi.json. primarySpecies 'formA' (Breath 18, Scar 18),
    // secondarySpecies 'formB' (Sorrow 9), but assignedTiers Growth 4,
    // Pulse 2, Elation 3.
    const figment = makeFigment({
      primarySpecies: 'formA',
      secondarySpecies: 'formB',
      assignedTiers: {
        'Growth Essence': 4,
        'Pulse Essence': 2,
        'Elation Essence': 3,
      },
    });

    const result = computeFigmentImportRequirements(figment, ['formA', 'formB'], {
      'Growth Essence': 4,
      'Pulse Essence': 2,
      'Elation Essence': 3,
    });

    // The result must reflect the figment's assigned tiers, not the species
    // unlockCost. The species tiers (Breath/Scar/Sorrow) are absent because
    // the player already owns the species they used to build the figment.
    expect(result.tierRows).toEqual([
      { essence: 'Elation Essence', tier: 3, unlocked: true },
      { essence: 'Growth Essence', tier: 4, unlocked: true },
      { essence: 'Pulse Essence', tier: 2, unlocked: true },
    ]);
  });

  it('marks a figment with assigned tiers as locked when the player has fewer tiers unlocked', () => {
    // Steadubi.json scenario: player made a figment with Growth 4, Pulse 2,
    // Elation 3 but then loaded a save where they only have Growth 1, Pulse 1,
    // Elation 0 unlocked. The Growth and Elation rows must be locked.
    const figment = makeFigment({
      primarySpecies: 'formA',
      secondarySpecies: 'formB',
      assignedTiers: {
        'Growth Essence': 4,
        'Pulse Essence': 2,
        'Elation Essence': 3,
      },
    });

    const result = computeFigmentImportRequirements(figment, ['formA', 'formB'], {
      'Growth Essence': 1,
      'Pulse Essence': 2,
    });

    expect(result.tierRows).toEqual([
      { essence: 'Elation Essence', tier: 3, unlocked: false },
      { essence: 'Growth Essence', tier: 4, unlocked: false },
      { essence: 'Pulse Essence', tier: 2, unlocked: true },
    ]);
  });
});
