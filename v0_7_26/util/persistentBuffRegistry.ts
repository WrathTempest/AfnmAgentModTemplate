import { corruptionMap } from '../data/items/corruptions';
import { blueprints } from '../data/items/blueprints/blueprints';
import { items } from '../data/items/items';
import { mineConfigs } from '../data/mine/mineConfigs';
import { Buff } from '../types/buff';
import { Realm, realmToTier } from '../types/realm';

let corruptionBuffCache: Map<string, Buff> | undefined;
const getCorruptionBuffMap = (): Map<string, Buff> => {
  if (!corruptionBuffCache) {
    corruptionBuffCache = new Map(
      Object.values(corruptionMap).map((corruption) => [corruption.debuff.name, corruption.debuff]),
    );
    for (const item of items) {
      if (item.corruption) {
        corruptionBuffCache.set(item.corruption.debuff.name, item.corruption.debuff);
      }
    }
  }
  return corruptionBuffCache;
};

let formationBuffCache: Map<string, Buff> | undefined;
const getFormationBuffMap = (): Map<string, Buff> => {
  if (!formationBuffCache) {
    formationBuffCache = new Map();
    for (const item of items) {
      if (item.kind === 'formation') {
        for (const buff of item.buffs) {
          formationBuffCache.set(buff.name, buff);
        }
      }
    }
  }
  return formationBuffCache;
};

// Blueprint buff names now carry a `(I)`..`(IX)` realm tier suffix injected
// during room construction in `rooms.ts`. The suffix makes names unique across
// realms so name-keyed caches can no longer collide.
let blueprintBuffCache: Map<string, Buff> | undefined;
const getBlueprintBuffMap = (): Map<string, Buff> => {
  if (!blueprintBuffCache) {
    blueprintBuffCache = new Map();
    for (const blueprint of blueprints) {
      if (blueprint.room.kind === 'buff') {
        for (const buff of blueprint.room.buffs) {
          blueprintBuffCache.set(buff.name, buff);
        }
      }
    }
  }
  return blueprintBuffCache;
};

// Matches names that already end in a realm tier suffix like "Practised (II)".
const REALM_TIER_SUFFIX = / \((-|I|II|III|IV|V|VI|VII|VIII|IX)\)$/;

/**
 * Look up the current canonical definition of a persistent buff by name.
 * Saved buff entries on `player.monthBuffs` may be stale, so this lets us
 * refresh icon, stats, persistence config, and other declarative fields each
 * time we read or write the buff.
 *
 * Legacy saved blueprint buffs lack the `(tier)` suffix that newer entries
 * carry in their name. When `name` has no tier suffix we fall back to the
 * player's current realm tier so those entries still resolve to a real
 * canonical definition instead of being treated as orphaned.
 */
export const getPersistentBuff = (name: string, playerRealm: Realm): Buff | undefined => {
  for (const config of Object.values(mineConfigs)) {
    if (config.sicknessBuff?.name === name) {
      return config.sicknessBuff;
    }
  }
  const corruption = getCorruptionBuffMap().get(name);
  if (corruption) {
    return corruption;
  }
  const blueprintMap = getBlueprintBuffMap();
  const blueprint = blueprintMap.get(name);
  if (blueprint) {
    return blueprint;
  }
  const formationMap = getFormationBuffMap();
  if (!REALM_TIER_SUFFIX.test(name)) {
    const tieredName = `${name} (${realmToTier[playerRealm]})`;
    const blueprintFallback = blueprintMap.get(tieredName);
    if (blueprintFallback) {
      return blueprintFallback;
    }
    const formationFallback = formationMap.get(tieredName);
    if (formationFallback) {
      return formationFallback;
    }
  }
  const formation = formationMap.get(name);
  if (formation) {
    return formation;
  }
  return undefined;
};

/**
 * Rebuild a saved buff entry from its canonical definition, preserving only
 * the dynamic per-instance state (current stacks, internalState, storedValues).
 * Non-persistent buffs (those not present in any registered config) are
 * returned untouched.
 *
 * If the saved entry resolves to a canonical buff under a different name
 * (legacy blueprint buffs whose name didn't yet carry a realm tier suffix),
 * the rehydrated buff adopts the canonical name so the upgrade is sticky.
 */
export const rehydratePersistentBuff = (saved: Buff, playerRealm: Realm): Buff => {
  const canonical = getPersistentBuff(saved.name, playerRealm);
  if (!canonical) {
    return saved;
  }
  return {
    ...canonical,
    ...(saved.additionalVariables && {
      additionalVariables: { ...canonical.additionalVariables, ...saved.additionalVariables },
    }),
    stacks: saved.stacks,
    internalState: saved.internalState ?? canonical.internalState,
    storedValues: saved.storedValues ?? canonical.storedValues,
  };
};
