import { locationMap, rootLocations } from '../data/locations/locations';
import { ConditionalLink, ExplorationLink, GameLocation } from '../types/location';
import { getExpressionDependencies } from './evalExpNoFloor';
import { discoverUnlockedLocations, getExplorationUnlockFlag } from './locationUtils';

export interface UnlockedLocations {
  /** Every unlocked location, in discovery order. */
  locations: GameLocation[];
  /** The names of {@link locations}, for O(1) membership checks. */
  names: Set<string>;
}

/**
 * The flag keys that, when changed, could change which locations are unlocked.
 * Derived from the static location graph: every exploration-unlock flag plus
 * every variable read by a root, exploration, or conditional link condition.
 * The whole reachable graph is collected (not just currently unlocked branches)
 * so the set is a safe superset: a stale unlocked set is never returned, at
 * worst the graph is re-walked when it need not have been.
 *
 * Recomputed if a mod registers new root locations (the only way the graph
 * grows at runtime), detected via the root count.
 */
let graphDependencyKeys: string[] | null = null;
let graphDependencyRootCount = -1;

export const getLocationGraphDependencyKeys = (): string[] => {
  if (graphDependencyKeys && graphDependencyRootCount === rootLocations.length) {
    return graphDependencyKeys;
  }

  const keys = new Set<string>();
  const visited = new Set<string>();

  const visit = (location: GameLocation): void => {
    if (visited.has(location.name)) {
      return;
    }
    visited.add(location.name);

    for (const child of location.unlocks ?? []) {
      if (child == null) {
        continue;
      }

      if (child.exploration != null) {
        const link = child as ExplorationLink;
        keys.add(getExplorationUnlockFlag(location, link));
        if (link.condition) {
          for (const dep of getExpressionDependencies(link.condition)) {
            keys.add(dep);
          }
        }
      } else {
        const link = child as ConditionalLink;
        for (const dep of getExpressionDependencies(link.condition)) {
          keys.add(dep);
        }
      }

      visit(child.location);
    }
  };

  for (const root of rootLocations) {
    for (const dep of getExpressionDependencies(root.condition)) {
      keys.add(dep);
    }
    const location = locationMap[root.locationName];
    if (location) {
      visit(location);
    }
  }

  graphDependencyKeys = [...keys];
  graphDependencyRootCount = rootLocations.length;
  return graphDependencyKeys;
};

/** Snapshots the values of the given flag keys for later change detection. */
export const buildFlagSnapshot = (
  keys: string[],
  flags: Record<string, number>,
): Map<string, number> => {
  const snapshot = new Map<string, number>();
  for (const key of keys) {
    snapshot.set(key, flags[key] ?? 0);
  }
  return snapshot;
};

/** True if any of the watched flag keys differs from the snapshot. */
export const flagDependenciesChanged = (
  keys: string[],
  flags: Record<string, number>,
  snapshot: Map<string, number>,
): boolean => {
  for (const key of keys) {
    if ((flags[key] ?? 0) !== snapshot.get(key)) {
      return true;
    }
  }
  return false;
};

/**
 * Caches the unlocked-location walk and only re-runs it when a flag the
 * location graph reads actually changes value. Returns the same object
 * reference until that happens, so downstream consumers can compare by
 * reference to detect a real change.
 */
export class UnlockedLocationsCache {
  private lastFlags: Record<string, number> | null = null;
  private snapshot: Map<string, number> = new Map();
  private result: UnlockedLocations | null = null;

  get(flags: Record<string, number>): UnlockedLocations {
    if (this.result) {
      if (flags === this.lastFlags) {
        return this.result;
      }
      if (!flagDependenciesChanged(getLocationGraphDependencyKeys(), flags, this.snapshot)) {
        this.lastFlags = flags;
        return this.result;
      }
    }

    const locations: GameLocation[] = [];
    discoverUnlockedLocations(flags, locations);
    const names = new Set<string>();
    for (const location of locations) {
      names.add(location.name);
    }

    this.result = { locations, names };
    this.snapshot = buildFlagSnapshot(getLocationGraphDependencyKeys(), flags);
    this.lastFlags = flags;
    return this.result;
  }
}

// A single app-wide cache. There is only ever one provider, and every render
// reads the same flags object, so a shared instance lets React consumers (via
// the context) and plain helper functions (which cannot use hooks) hit the same
// cache.
const sharedUnlockedLocationsCache = new UnlockedLocationsCache();

/**
 * Returns the cached set of unlocked locations for the given flags, walking the
 * location graph only when a flag it reads has changed. Use this from plain
 * functions; React components should prefer the `useUnlockedLocations` hook.
 */
export const getCachedUnlockedLocations = (flags: Record<string, number>): UnlockedLocations =>
  sharedUnlockedLocationsCache.get(flags);
