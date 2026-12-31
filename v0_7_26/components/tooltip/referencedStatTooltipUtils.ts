import {
  combatStatistics,
  combatStatToName,
  craftingStatistics,
  craftingStatToName,
  uncommonStatTooltips,
  uncommonCraftingStatTooltips,
} from '../../types/stat';
import { t } from '../../util/translation';

// Rewards identify stats by key, while custom effect text can mention them by name.
// Walk nested buffs too, so stats granted by a triggered effect are explained.
function collectReferences(value: unknown, references: Set<string>, visited: Set<object>) {
  if (typeof value === 'string') {
    references.add(value);
  } else if (value && typeof value === 'object' && !visited.has(value)) {
    visited.add(value);
    for (const [key, child] of Object.entries(value)) {
      if (child !== undefined && child !== null) references.add(key);
      collectReferences(child, references, visited);
    }
  }
}

export type ReferenceSources = {
  combat?: readonly unknown[];
  crafting?: readonly unknown[];
  excludeReferences?: readonly unknown[];
};

export function findReferencedStats({
  combat = [],
  crafting = [],
  excludeReferences = [],
}: ReferenceSources) {
  const descriptions = new Set<string>();
  const collect = <S extends string>(
    values: readonly unknown[],
    stats: readonly S[],
    names: Record<S, string>,
    tooltips: Partial<Record<S, string>>,
    context: 'combatStat' | 'craftingStat',
  ): Partial<Record<S, boolean>> => {
    const references = new Set<string>();
    collectReferences(values, references, new Set());
    const found: Partial<Record<S, boolean>> = {};
    for (const stat of stats) {
      const description = tooltips[stat];
      if (!description || descriptions.has(description)) continue;
      const labels = [names[stat], t(names[stat], {}, context)];
      if (
        references.has(stat) ||
        [...references].some((text) =>
          labels.some((label) => {
            const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return new RegExp(`(^|[^\\p{L}\\p{N}_])${escaped}($|[^\\p{L}\\p{N}_])`, 'u').test(
              text,
            );
          }),
        )
      ) {
        found[stat] = true;
        descriptions.add(description);
      }
    }
    return found;
  };

  // Seed the same description deduplication used below with explanations supplied by a sibling.
  collect(
    excludeReferences,
    combatStatistics,
    combatStatToName,
    uncommonStatTooltips,
    'combatStat',
  );
  collect(
    excludeReferences,
    craftingStatistics,
    craftingStatToName,
    uncommonCraftingStatTooltips,
    'craftingStat',
  );
  return {
    combat: collect(combat, combatStatistics, combatStatToName, uncommonStatTooltips, 'combatStat'),
    crafting: collect(
      crafting,
      craftingStatistics,
      craftingStatToName,
      uncommonCraftingStatTooltips,
      'craftingStat',
    ),
  };
}

export function hasReferencedStatTooltips(sources: ReferenceSources) {
  const found = findReferencedStats(sources);
  return Object.values(found.combat).some(Boolean) || Object.values(found.crafting).some(Boolean);
}
