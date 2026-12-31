import { lifeformMap } from '../data/life/forms/forms';
import { essences } from '../data/life/essence/essences';
import { KnownTechnique } from '../types/technique';
import { LifeEssenceItem } from '../types/item';

/**
 * Get all available techniques for a lifeform based on its evolution path and
 * the figment's per-essence assigned tiers.
 * @param evolutionPath - Array of form names representing the lifeform's evolution history
 * @param assignedTiers - Per-essence assigned tier on this figment. Thresholds
 *   apply where threshold.level <= assignedTiers[essenceName].
 */
export function getLifeformTechniques(
  evolutionPath: string[],
  assignedTiers: Record<string, number> = {},
): KnownTechnique[] {
  const techniques: KnownTechnique[] = [];
  const seenNames = new Set<string>();

  // Get techniques from ALL forms in the evolution path
  evolutionPath.forEach((formName) => {
    const lifeform = lifeformMap[formName];
    if (lifeform) {
      lifeform.techniques.forEach((technique) => {
        if (!seenNames.has(technique.name)) {
          techniques.push({
            name: technique.name,
          });
          seenNames.add(technique.name);
        }
      });
    }
  });

  Object.entries(assignedTiers).forEach(([essenceName, assignedTier]) => {
    if (assignedTier <= 0) return;
    const essence = essences.find((e) => e.name === essenceName) as LifeEssenceItem | undefined;
    if (!essence?.thresholds) return;
    essence.thresholds.forEach((threshold) => {
      if (threshold.level > assignedTier) return;
      threshold.techniques.forEach((technique) => {
        if (!seenNames.has(technique.name)) {
          techniques.push({ name: technique.name });
          seenNames.add(technique.name);
        }
      });
    });
  });

  return techniques;
}
