/**
 * Pure helper for computing the requirements shown in the Import Figment dialog
 * (src/screens/lifeFlourishing/FigmentExportImport.tsx).
 *
 * Importing a figment does not consume essences; it gates on whether the
 * importing player has already unlocked the lifeforms and the underlying
 * essence tiers the figment relies on. The check enforces exactly two things:
 *
 *   - lifeforms: primary + secondary species must be in `unlockedSpecies`.
 *   - essence tiers: for every essence the figment actually uses
 *     (`assignedTiers`), the player's `essenceTiersUnlocked[essence]` must be
 *     at least the required tier. A figment without `assignedTiers` has no
 *     tier requirements. The species' own `unlockCost` is the price the
 *     player already paid to unlock the species, so it is irrelevant here.
 *   - techniques: every technique name referenced by any stance must exist
 *     in `techniqueMap`.
 *
 * See issue #8586.
 */

import type { StoredFigment } from '../../types/breakthrough';
import { lifeformMap } from '../../data/life/forms/forms';
import { techniqueMap } from '../../data/techniques/techniques';

export interface LifeformRow {
  label: string;
  unlocked: boolean;
}

export interface TierRow {
  /** Essence name, e.g. "Scar Essence". */
  essence: string;
  /** Required tier for this essence on the figment. */
  tier: number;
  /** Whether the player has at least `tier` tiers of this essence unlocked. */
  unlocked: boolean;
}

export interface TechniqueRow {
  name: string;
  known: boolean;
}

export interface ComputedRequirements {
  lifeformRows: LifeformRow[];
  tierRows: TierRow[];
  techniqueRows: TechniqueRow[];
}

/**
 * Compute the import requirements for a figment given the importing player's
 * unlock state.
 *
 * @param figment The figment the player wants to import.
 * @param unlockedSpecies Species the player has unlocked globally.
 * @param essenceTiersUnlocked Map of essence name -> number of tiers the
 *   player has unlocked (the same shape used by
 *   `state.breakthrough.lifeFlourishing.essenceTiersUnlocked`).
 */
export const computeFigmentImportRequirements = (
  figment: StoredFigment,
  unlockedSpecies: string[],
  essenceTiersUnlocked: Record<string, number>,
): ComputedRequirements => {
  // --- Lifeforms ---
  // Either species slot may be undefined for figments that have not yet
  // been fully built; skip the missing row so the dialog only asks for
  // what the figment actually carries.
  const unlockedSet = new Set(unlockedSpecies);
  const lifeformRows: LifeformRow[] = [];
  const pushSpecies = (species: string | undefined): void => {
    if (!species) return;
    const form = lifeformMap[species];
    lifeformRows.push({
      label: form ? form.species : species,
      unlocked: unlockedSet.has(species),
    });
  };
  pushSpecies(figment.primarySpecies);
  pushSpecies(figment.secondarySpecies);

  // --- Essence tiers ---
  // The tier check is sourced exclusively from the figment's assignedTiers
  // (the actual essence tiers the figment uses). The species' unlockCost is
  // the cost to unlock the species. The player has already paid it to be
  // able to create the figment in the first place, so it is never relevant
  // for gating import. See issue #8586.
  const tierRows: TierRow[] = [];
  for (const [essence, tier] of Object.entries(figment.assignedTiers ?? {})) {
    if (!tier || tier <= 0) continue;
    tierRows.push({
      essence,
      tier,
      unlocked: (essenceTiersUnlocked[essence] ?? 0) >= tier,
    });
  }
  tierRows.sort((a, b) => a.essence.localeCompare(b.essence));

  // --- Techniques (every non-empty technique name referenced by stances) ---
  const used = new Set<string>();
  for (const stance of figment.stances) {
    for (const tech of stance.techniques) {
      if (tech) used.add(tech);
    }
  }
  const techniqueRows: TechniqueRow[] = Array.from(used)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({
      name,
      known: techniqueMap[name] !== undefined,
    }));

  return { lifeformRows, tierRows, techniqueRows };
};
