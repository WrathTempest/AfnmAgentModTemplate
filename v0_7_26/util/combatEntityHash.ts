import { CombatEntity } from '../types/entity';
import { Buff } from '../types/buff';
import { CombatArtefact } from '../types/entity';
import { CombatStatistic, combatStatistics } from '../types/stat';

// Fast numeric hash combination using FNV-1a algorithm
function hashNumber(hash: number, value: number): number {
  // FNV-1a: XOR then multiply by prime
  hash ^= value;
  hash = Math.imul(hash, 16777619);
  return hash;
}

function hashString(hash: number, str: string): number {
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash;
}

// Computes the hash contribution of a buff's static fields (name, flag,
// buffType, stats keys+values, condition). These never change for a buff
// instance at runtime, so the result can be cached on the buff and reused
// across calls. Use computeBuffStaticHash from outside to populate the cache.
export function computeBuffStaticHash(buff: Buff): number {
  let h = 2166136261;
  h = hashString(h, buff.name);
  if (buff.flag) {
    h = hashString(h, buff.flag);
  }
  if (buff.buffType) {
    h = hashString(h, buff.buffType);
  }
  if (buff.stats) {
    for (const key in buff.stats) {
      h = hashString(h, key);
      const scaling = buff.stats[key as CombatStatistic];
      if (scaling && scaling.stat) {
        h = hashString(h, scaling.stat);
        h = hashNumber(h, scaling.value);
      }
    }
  }
  if (buff.condition) {
    h = hashString(h, JSON.stringify(buff.condition));
  }
  return h;
}

// Fast incremental hash that avoids JSON.stringify
function hashBuff(hash: number, buff: Buff): number {
  // Static portion: use the precomputed value if present (populated by
  // cloneCombatEntity / createBuff). Otherwise fall back to computing it
  // inline, which matches the old per-call cost.
  if (buff._staticHash !== undefined) {
    hash = hashNumber(hash, buff._staticHash);
  } else {
    hash = hashNumber(hash, computeBuffStaticHash(buff));
  }

  // Dynamic portion: changes during combat.
  hash = hashNumber(hash, buff.stacks);
  if (buff.guardianHp !== undefined) {
    hash = hashNumber(hash, buff.guardianHp);
  }
  if (buff.guardianMaxHp !== undefined) {
    hash = hashNumber(hash, buff.guardianMaxHp);
  }
  if (buff.additionalVariables) {
    for (const [key, value] of Object.entries(buff.additionalVariables)) {
      hash = hashString(hash, key);
      hash = hashNumber(hash, value);
    }
  }
  // internalState feeds stat scaling (getActualStat layers it onto a buff's
  // scaling variables), so a change to it must bust the variables cache.
  if (buff.internalState) {
    for (const key in buff.internalState) {
      hash = hashString(hash, key);
      hash = hashNumber(hash, buff.internalState[key]);
    }
  }

  return hash;
}

/** Hashes an artefact's static fields. Name, technique icons and technique
 *  tooltips are fixed for an artefact instance, so this is computed once and
 *  cached on the artefact rather than re-walking those strings per call. */
export function computeArtefactStaticHash(artefact: CombatArtefact): number {
  let h = 2166136261;
  h = hashString(h, artefact.name);
  for (const tech of artefact.techniques) {
    h = hashString(h, tech.icon);
    if (tech.tooltip) {
      h = hashString(h, tech.tooltip);
    }
  }
  return h;
}

/** Cached per artefact instance. A WeakMap rather than a field on the artefact:
 *  equipment can arrive already frozen (immer deep-freezes Redux state in dev, and
 *  entity clones freeze their contents), and assigning to a frozen object throws. */
const artefactStaticHashes = new WeakMap<CombatArtefact, number>();

function hashArtefact(hash: number, artefact: CombatArtefact): number {
  let staticHash = artefactStaticHashes.get(artefact);
  if (staticHash === undefined) {
    staticHash = computeArtefactStaticHash(artefact);
    artefactStaticHashes.set(artefact, staticHash);
  }
  return hashNumber(hash, staticHash);
}

// Current-resource scalars. These change on (almost) every hit as damage,
// barrier, toxicity, temp health and qi droplets fluctuate. They are EXCLUDED
// from the structural hash so the structural-variables cache survives that
// churn, and folded back into the full hash so the per-call cache still keys on
// them. See getVariablesFromEntity for the two-tier caching that this enables.
export const RESOURCE_STATS: readonly CombatStatistic[] = [
  'hp',
  'barrier',
  'toxicity',
  'temphp',
  'qiDroplets',
];
const RESOURCE_STAT_SET = new Set<string>(RESOURCE_STATS);

/** Every combat stat except the current-resource scalars, in a fixed order. The
 *  structural hash walks this so it hashes stat VALUES positionally instead of
 *  hashing each key name on every call. */
const STRUCTURAL_STATS: readonly CombatStatistic[] = combatStatistics.filter(
  (s) => !RESOURCE_STAT_SET.has(s),
);

export function invalidateEntityHash(entity: CombatEntity): void {
  entity._cachedHash = undefined;
  entity._structuralHash = undefined;
  entity._buffIndexes = undefined;
  entity._preTriggerSnapshot = undefined;
  // Bump the mutation stamp so the lazy stat memo's cross-generation reuse sees
  // this change. invalidateEntityHash is the canonical "entity changed" signal for
  // code that mutates outside mutateCombatEntity; both paths must advance the stamp
  // or a stat slot could be wrongly reused across a boundary. See combatVariables.ts.
  entity._statStamp = (entity._statStamp ?? 0) + 1;
}

// Hashes everything that affects an entity's computed stats EXCEPT the current
// resource scalars. This is the part that stays constant across the per-hit
// resource drain, so the structural-variables cache can be keyed on it.
function computeStructuralHashNumber(entity: CombatEntity): number {
  // Start with FNV-1a offset basis
  let hash = 2166136261;

  // Hash entity basic properties
  hash = hashString(hash, entity.image ?? '');
  hash = hashString(hash, entity.realm);
  hash = hashNumber(hash, entity.vitalityMultiplier ?? 1);
  hash = hashNumber(hash, entity.defensivePowerMultiplier ?? 1);
  hash = hashNumber(hash, entity.combatStartMaxhp ?? entity.stats.maxhp);
  hash = hashNumber(hash, entity.partyCount ?? entity.party?.length ?? 0);
  if (entity.barrierLife) {
    hash = hashNumber(hash, entity.barrierLife.baseMaxHp);
    hash = hashNumber(hash, entity.barrierLife.barrierPerHealth);
  }
  hash = hashString(hash, String(entity.charismaMultiplier ?? 1));
  hash = hashString(hash, entity.entityType ?? 'Enemy');

  // Hash all stats except the current-resource scalars. Walk the fixed
  // STRUCTURAL_STATS list rather than `for...in` over entity.stats: CombatStatsMap
  // is exactly `combatStatistics`, so the key set never varies and each stat's
  // position in the list already identifies it. Hashing the key NAMES added ~600
  // character operations per call (60 keys of ~10 chars) without distinguishing
  // anything, and this runs on every structural-hash miss.
  for (let i = 0; i < STRUCTURAL_STATS.length; i++) {
    hash = hashNumber(hash, entity.stats[STRUCTURAL_STATS[i]] ?? 0);
  }

  // Hash buffs in insertion order. createBuff appends and consumeBuff splices,
  // so two entities with equal buff content always have equal arrays here.
  // Skipping the sort avoids a per-call array spread + N localeCompare calls.
  for (const buff of entity.buffs) {
    if (!buff?.name) continue; // Skip invalid buffs
    hash = hashBuff(hash, buff);
  }

  // Hash artefacts in insertion order. Artefacts are added once at init and
  // never reordered, so the sort was always a no-op.
  // Test fixtures and partially-constructed entities may not have the array
  // set; default to empty so the structural hash can be computed without
  // throwing on the for-of.
  for (const artefact of entity.artefacts ?? []) {
    if (artefact?.kind !== 'artefact') continue; // Skip non-artefacts
    hash = hashArtefact(hash, artefact);
  }

  return hash;
}

// Structural hash: identifies the entity's stat-affecting structure (base
// stats, buffs, artefacts) independent of its current resource scalars. Cached
// on entity._structuralHash and cleared by invalidateEntityHash.
export function calculateStructuralHash(entity: CombatEntity): string {
  if (entity._structuralHash !== undefined) return entity._structuralHash;
  const result = (computeStructuralHashNumber(entity) >>> 0).toString(16);
  entity._structuralHash = result;
  return result;
}

export function calculateCombatEntityHash(entity: CombatEntity): string {
  if (entity._cachedHash !== undefined) return entity._cachedHash;

  // Full hash = structural hash folded together with the current resource
  // scalars. Computed in one pass; the structural-hash cache is refreshed from
  // the same number so a follow-up calculateStructuralHash call is a cache hit.
  // Always overwrite (not just when undefined): some call sites clear only
  // _cachedHash to force a recompute (e.g. createPlayerCombatEntity), so this
  // recompute must also re-establish a consistent _structuralHash. Since
  // getVariablesFromEntity always calls this before reading the structural hash,
  // the structural-cache fast path can never observe a stale value.
  const structuralNum = computeStructuralHashNumber(entity);
  entity._structuralHash = (structuralNum >>> 0).toString(16);

  let hash = structuralNum;
  for (const key of RESOURCE_STATS) {
    hash = hashNumber(hash, entity.stats[key] ?? 0);
  }

  const result = (hash >>> 0).toString(16);
  entity._cachedHash = result;
  return result;
}
