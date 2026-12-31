import { ServerRosterEntry } from '../../data/patreon/patreonSupporters';
import { buildSubmissionToEnemyEntity } from './sectSparringDisciple';
import { EnemyEntity } from '../../types/entity';
import bakedRosterData from '../../data/patreon/bakedRoster.json';

const CACHE_FILE = 'challengeBoard_roster.json';
export const BAKED_ROSTER = bakedRosterData as { entries: ServerRosterEntry[]; fetchedAt: string };

export interface RosterCache {
  entries: ServerRosterEntry[];
  lastFetchedAt: string;
}

export async function readCache(): Promise<RosterCache | null> {
  try {
    const raw = await window.myFS?.readCacheFile(CACHE_FILE);
    if (!raw) return null;
    return JSON.parse(raw) as RosterCache;
  } catch {
    return null;
  }
}

export async function writeCache(cache: RosterCache): Promise<void> {
  try {
    await window.myFS?.writeCacheFile(CACHE_FILE, JSON.stringify(cache));
  } catch {
    // non-critical
  }
}

export function entriesToEntities(entries: ServerRosterEntry[]): EnemyEntity[] {
  return entries.map((e) => buildSubmissionToEnemyEntity(e));
}

/** Merges delta entries (including tombstones) into a mutable base array in-place. */
export function mergeEntries(base: ServerRosterEntry[], delta: ServerRosterEntry[]): void {
  for (const entry of delta) {
    if (!entry.id) continue;
    const idx = base.findIndex((e) => e.id !== undefined && e.id === entry.id);
    if (entry.deleted === true) {
      if (idx >= 0) base.splice(idx, 1);
    } else if (idx >= 0) {
      base[idx] = entry;
    } else {
      base.push(entry);
    }
  }
}

/**
 * Returns the effective base for this session as a { entries, lastFetchedAt } pair.
 *
 * If the local cache is newer than the baked snapshot, use it as-is. It already
 * represents the full merged state with tombstones applied, and its timestamp is
 * the correct `since` for the next delta fetch.
 *
 * If the baked snapshot is newer (e.g. first run after a new release), reset to the
 * baked entries and timestamp, discarding the stale cache.
 */
export function getEffectiveBase(cache: RosterCache | null): RosterCache {
  if (cache && cache.lastFetchedAt > BAKED_ROSTER.fetchedAt) {
    return { entries: [...cache.entries], lastFetchedAt: cache.lastFetchedAt };
  }
  return { entries: [...BAKED_ROSTER.entries], lastFetchedAt: BAKED_ROSTER.fetchedAt };
}
