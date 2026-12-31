import type { CurrentCombatState } from '../types/combat';
import type { CombatEffectTracking } from '../types/entity';
import type { CombatUsageBias } from '../types/reduxState';
import { techniqueMap } from '../data/techniques/techniques';
import { getTechniqueTypes } from './techniqueTypes';

const normalize = (values: Record<string, number>): Record<string, number> => {
  const total = Object.values(values).reduce((sum, value) => sum + value, 0);
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, total ? value / total : 0]));
};

/** Uses only the player's results, excluding party members and simulated training. */
export function getCombatUsageSample(combat: CurrentCombatState): CombatUsageBias | undefined {
  if (combat.trainingMode || combat.playerState?.entityType !== 'Player') return undefined;

  const uses: Record<string, number> = {};
  const techniquePaths = new Map<string, string>();
  const attempts: { name: string; path: string; failed: boolean }[] = [];
  const activeAttempts = new Map<string, (typeof attempts)[number]>();
  for (const entry of combat.combatLog) {
    if (entry.entity !== 'Player') continue;
    const name = entry.meta?.techniqueName;
    if (name && techniqueMap[name]) {
      const attempt = { name, path: entry.path, failed: Boolean(entry.meta?.failed) };
      attempts.push(attempt);
      activeAttempts.set(entry.path, attempt);
    }
    if (entry.meta?.failed) {
      const attempt = activeAttempts.get(entry.path);
      if (attempt) attempt.failed = true;
    }
  }
  for (const attempt of attempts) {
    if (attempt.failed) continue;
    uses[attempt.name] = (uses[attempt.name] ?? 0) + 1;
    techniquePaths.set(attempt.path, attempt.name);
  }
  // Older combat snapshots can lack structured logs. Retain their stance-use data.
  if (!Object.keys(uses).length && !combat.combatLog.some((entry) => entry.meta?.techniqueName)) {
    for (const stance of Object.values(combat.stanceTracking)) {
      for (const name of stance.techniques) {
        if (techniqueMap[name]) uses[name] = (uses[name] ?? 0) + stance.count;
      }
    }
  }
  if (!Object.keys(uses).length) return undefined;

  const owners = new Map<string, Set<string>>();
  for (const name of Object.keys(uses)) {
    owners.set(name, new Set([name]));
  }
  const pathCache = new Map<string, string | undefined>();
  const originatingTechnique = (path: string): string | undefined => {
    if (pathCache.has(path)) return pathCache.get(path);
    let parent = path;
    while (parent) {
      const name = techniquePaths.get(parent);
      if (name) {
        pathCache.set(path, name);
        return name;
      }
      const separator = parent.lastIndexOf('.');
      if (separator < 0) break;
      parent = parent.slice(0, separator);
    }
    pathCache.set(path, undefined);
    return undefined;
  };
  const creations = combat.combatLog.flatMap((entry) => {
    if (!entry.effects?.buffsCreated && !entry.effects?.buffsInflicted) return [];
    return [{
      player: entry.entity === 'Player',
      technique: originatingTechnique(entry.path),
      source: entry.effects.source,
      buffs: Object.keys({ ...entry.effects.buffsCreated, ...entry.effects.buffsInflicted }),
    }];
  });
  // Attribute autonomous buff results back to the techniques that created them.
  // Revisit chains because a buff can create another buff before its own log entry.
  for (let changed = true; changed;) {
    changed = false;
    for (const creation of creations) {
      const sourceOwners = creation.technique
        ? new Set([creation.technique])
        : creation.player ? owners.get(creation.source) : undefined;
      if (!sourceOwners) continue;
      for (const buff of creation.buffs) {
        const existing = owners.get(buff) ?? new Set<string>();
        for (const name of sourceOwners) {
          if (!existing.has(name)) {
            existing.add(name);
            changed = true;
          }
        }
        owners.set(buff, existing);
      }
    }
  }

  const performance: Record<string, number> = {};
  const metrics: (keyof Pick<
    CombatEffectTracking,
    'damage' | 'barrier' | 'healing' | 'temphp' | 'intercepted'
  >)[] = ['damage', 'barrier', 'healing', 'temphp', 'intercepted'];
  const tracking = combat.playerState.effectTracking;
  for (const metric of metrics) {
    const ranked = Object.entries(tracking)
      .filter(([, result]) => result[metric] > 0)
      .sort((a, b) => b[1][metric] - a[1][metric]);
    for (const [source, result] of ranked) {
      const sourceOwners = owners.get(source);
      if (!sourceOwners?.size) continue;
      // Equal contributions share a rank. Raw damage cannot overwhelm the healing graph.
      const rank = ranked.filter(([, other]) => other[metric] > result[metric]).length + 1;
      for (const name of sourceOwners) {
        performance[name] = (performance[name] ?? 0) + 1 / (rank * sourceOwners.size);
      }
    }
  }
  const frequency = normalize(uses);
  const effect = normalize(performance);
  const hasPerformance = Object.keys(effect).length > 0;
  const techniques = Object.fromEntries(Object.keys(uses).map((name) => [
    name, hasPerformance ? (frequency[name] + (effect[name] ?? 0)) / 2 : frequency[name],
  ]));
  const schools: CombatUsageBias['schools'] = {};
  for (const [name, weight] of Object.entries(techniques)) {
    const types = getTechniqueTypes(techniqueMap[name]);
    if (!types.length) types.push('none');
    for (const school of types) schools[school] = (schools[school] ?? 0) + weight / types.length;
  }
  return { combats: 1, schools, techniques };
}

export function averageCombatUsage(
  previous: CombatUsageBias | undefined,
  sample: CombatUsageBias,
): CombatUsageBias {
  if (!previous?.combats) return sample;
  const combats = previous.combats + 1;
  const mean = (old: Partial<Record<string, number>>, next: Partial<Record<string, number>>) =>
    Object.fromEntries([...new Set([...Object.keys(old), ...Object.keys(next)])].map((key) => [
      key, ((old[key] ?? 0) * previous.combats + (next[key] ?? 0)) / combats,
    ]));
  return {
    combats,
    schools: mean(previous.schools, sample.schools),
    techniques: mean(previous.techniques, sample.techniques),
  };
}

/** Mixes saved combat weights with a configurable uniform share for variety. */
export function chooseWithCombatBias<T>(
  candidates: readonly T[],
  score: (candidate: T) => number,
  random: () => number = Math.random,
  varietyWeight = 0.2,
): T | undefined {
  const total = candidates.reduce((sum, candidate) => sum + Math.max(0, score(candidate)), 0);
  let roll = random();
  for (const candidate of candidates) {
    roll -= total ? varietyWeight / candidates.length + (1 - varietyWeight) * Math.max(0, score(candidate)) / total : 1 / candidates.length;
    if (roll < 0) return candidate;
  }
  return candidates.at(-1);
}
