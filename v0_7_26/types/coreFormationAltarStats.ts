import type { CombatStatistic, CraftingStatistic, Scaling } from './stat';

export interface CoreFormationAltarStats {
  /** Aggregated combat stat rewards as `Scaling`. Same-shape contributions
   *  (matching `stat` field) from multiple altars are summed into one entry;
   *  the rare different-shape collision drops to the first contributor so
   *  display stays simple. Consumers that need the resolved numeric value
   *  (entity creators) should evaluate each Scaling against the relevant
   *  entity stats. */
  combatStats: Partial<{ [key in CombatStatistic]: Scaling }>;
  /** Aggregated crafting stat rewards as `Scaling`. */
  craftingStats: Partial<{ [key in CraftingStatistic]: Scaling }>;
  /** Per-altar breakdown - retains the raw Scaling each altar contributed so
   *  UI can render per-altar lines (e.g. the altar screen tooltip). */
  altarContributions: {
    locationName: string;
    combatStats: Partial<{ [key in CombatStatistic]: Scaling }>;
    craftingStats: Partial<{ [key in CraftingStatistic]: Scaling }>;
  }[];
}