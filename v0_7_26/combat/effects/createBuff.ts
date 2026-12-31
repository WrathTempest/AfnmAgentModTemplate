import { combatInput } from '../combatReplayInputs';
import { calculateOvercrit } from '../../util/crit';
import { Buff, BuffEffect, CombatEntity } from '../../types';
import type { CombatVariables } from '../../util/combatVariables';
import { CurrentCombatState } from '../../types/combat';
import type { CombatStatistic } from '../../types/stat';
import { computeBuffStaticHash } from '../../util/combatEntityHash';
import { compareBuffPriority } from '../../util/compareBuffPriority';
import { createLog, getNextMessageId, messageDuration } from '../utils';
import { executeBuff } from './executeBuffRef';
import { triggerEffects } from './triggerEffects';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { getBuffIndexes, withBuffIndexPatch } from '../../util/buffIndexes';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { evalExp } from '../../util/evalExpNoFloor';
import { evaluateScaling, evaluateDefensiveScaling } from '../../util/evaluateScaling';
import {
  calculatePower,
  PowerBuckets,
  applyEnhancementToArtefactPower,
} from '../../util/calculatePower';
import { getTypeValueFromVariables } from '../../util/getTypeValueFromVariables';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { applyBuffAmplifiers } from './applyBuffAmplifiers';
import { formatNumber } from '../../util/formatNumber';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat, trTag } from '../../util/translation';

/**
 * Does the incoming buff contribute a non-zero value to any of the listed
 * stats? Evaluates each stat's scaling against the entity variables, seeded
 * with the incoming buff's stack count so per-stack scalings resolve at their
 * real contribution (matches the variable setup getActualStat uses when the
 * buff is on the entity).
 */
const statFilterMatches = (
  filter: CombatStatistic[],
  incomingBuff: Buff,
  incomingAmount: number,
  entity: CombatEntity,
  opponent: CombatEntity,
): boolean => {
  const incomingStats = incomingBuff.stats;
  if (incomingStats === undefined) return false;
  const slots = getTechniqueSlots(entity.realm);
  // Seed the incoming buff's stack count so per-stack scalings resolve at
  // their real contribution. Fall back to 1 when nothing is being applied
  // (the createBuff early-out filters 0 amounts upstream, so amount >= 1).
  const seedAmount = incomingAmount > 0 ? incomingAmount : 1;
  return filter.some((stat) => {
    const scaling = incomingStats[stat];
    if (scaling === undefined) return false;
    try {
      // `stacks` is the convention used by getActualStat for the buff's own
      // stack count when evaluating a per-stat scaling. Mirroring that here
      // means stack-based scalings resolve the same way they would once the
      // buff lands on the entity.
      const variables = getVariablesFromEntity(entity, opponent).child({
        stacks: seedAmount,
        [incomingBuff.name]: seedAmount,
      });
      return evaluateScaling(scaling, variables, slots) !== 0;
    } catch {
      // Treat unevaluable scalings (missing stat references etc.) as
      // non-matching; better safe than blindly firing the interceptor.
      return false;
    }
  });
};

/**
 * Does the interceptor react to the incoming buff? Matches by name when
 * `buff` is set, by category when `buffType` is set, or by stat when
 * `statFilter` is set. Any matching criterion is sufficient. Entries
 * without a criterion match nothing.
 */
const interceptorMatches = (
  interceptor: NonNullable<Buff['interceptBuffEffects']>[number],
  incomingBuff: Buff,
  incomingAmount: number,
  entity: CombatEntity,
  opponent: CombatEntity,
): boolean => {
  const hasStatFilter = interceptor.statFilter !== undefined && interceptor.statFilter.length > 0;
  const hasNameFilter = interceptor.buff !== undefined;
  const typeMatch =
    interceptor.buffType !== undefined && interceptor.buffType === incomingBuff.buffType;
  // Entries without any matching criterion must not accidentally fire.
  if (!hasNameFilter && !hasStatFilter) return typeMatch;

  let nameMatch = false;
  if (hasNameFilter) {
    // Direct property access in the predicate lets TypeScript narrow
    // `interceptor.buff` from `string | Buff | undefined` to `string | Buff`.
    const target = interceptor.buff!;
    nameMatch =
      typeof target === 'string' ? target === incomingBuff.name : target.name === incomingBuff.name;
  }

  let statMatch = false;
  if (hasStatFilter) {
    statMatch = statFilterMatches(
      interceptor.statFilter!,
      incomingBuff,
      incomingAmount,
      entity,
      opponent,
    );
  }

  // OR semantics: matching any criterion triggers the interceptor once.
  return nameMatch || typeMatch || statMatch;
};

/**
 * The scope a buff's own expressions (guardian maxHp, storedVariables,
 * initialState) are evaluated in: the applier's variables for a debuff, the
 * holder's for a self-buff, with the other side reachable as `target.*`.
 *
 * That is exactly what getVariablesFromEntity(source, opponent) already resolves,
 * so this returns the lazy scope rather than materialising it. Each of these sites
 * used to call asRecord twice and spread the results, building roughly four hundred
 * keys per call to read a handful.
 */
const buffEvalScope = (
  entity: CombatEntity,
  opponent: CombatEntity,
  applicationEntity: CombatEntity | undefined,
): CombatVariables =>
  applicationEntity !== undefined
    ? getVariablesFromEntity(applicationEntity, entity)
    : getVariablesFromEntity(entity, opponent);

/** Calculate guardian max HP from guardianIntercept.maxHp scaling, applying power buckets and crit. */
const calculateGuardianMaxHp = (
  buff: Buff,
  entity: CombatEntity,
  opponent: CombatEntity,
  enhancement: number,
  applicationEntity?: CombatEntity,
): { maxHp: number; didCrit: boolean; multiplier: number } => {
  const evalContext = buffEvalScope(entity, opponent, applicationEntity);

  const basePower = entity.stats.power;
  const powerBuckets: PowerBuckets = {
    basePower,
    enhancement,
    buffPower: (evalContext.get('power') ?? basePower) - basePower,
    affinityMult: getTypeValueFromVariables(
      evalContext,
      'Affinity',
      getTechniqueTypes(buff),
      buff.noneType,
    ),
    boostMult: getTypeValueFromVariables(
      evalContext,
      'Boost',
      getTechniqueTypes(buff),
      buff.noneType,
    ),
    masteryMult: 0,
  };
  // A fresh child, so the boosted power and the enhancement write land on their own
  // layer instead of mutating the shared scope.
  const boostedVars = evalContext.child({ power: calculatePower(powerBuckets) });
  applyEnhancementToArtefactPower(boostedVars, enhancement);

  let maxHp = evaluateDefensiveScaling(
    buff.guardianIntercept!.maxHp,
    boostedVars,
    getTechniqueSlots(entity.realm),
  );

  const { multiplier, didCrit } = calculateOvercrit(
    boostedVars.get('critchance') ?? 0,
    boostedVars.get('critmultiplier') ?? 0,
  );
  maxHp = Math.max(1, Math.floor(maxHp * multiplier));

  return { maxHp, didCrit, multiplier };
};

// Counter for generating unique buff instance IDs
let buffInstanceCounter = 0;
const generateBuffId = () =>
  `buff_${combatInput('clock', Date.now)}_${combatInput('ids', () => buffInstanceCounter++)}`;

export const createBuff = (
  buff: Buff,
  amount: number,
  entity: CombatEntity,
  opponent: CombatEntity,
  animations: string[],
  enhancement: number,
  combatState: CurrentCombatState,
  silent: boolean,
  parentBuffs: string[],
  applicationEntity?: CombatEntity, // The entity that applied this buff (for debuffs from opponent)
  targetUniqueId?: string, // Target specific buff instance for add operations
  parentPath?: string,
  // Seeds the new buff instance's internal state at creation, evaluated in the
  // applying effect's context (e.g. capturing absorbed damage).
  initialStateOverride?: Record<string, number>,
  // How the stacks combine with an existing instance: 'add' (default) adds to
  // the current stacks, 'replace' sets them to `amount` instead.
  stackMode: 'add' | 'replace' = 'add',
  options?: { instant?: boolean; freshIdentity?: boolean },
) => {
  const path = `${parentPath ?? 'combat'}.buff.create`;
  amount = Math.floor(amount);

  // Buff stacks should never go negative. A non-positive amount means the
  // technique's scaling collapsed below zero (e.g. Bottled Storm losing more
  // clouds to its storm-aspect penalty than it gains in base stacks); skip
  // the operation so an existing buff is not reduced into negative territory
  // and a new buff is not created with a negative stack count.
  if (amount <= 0) {
    createLog({
      combatState,
      entity,
      path,
      message: tr(`Skipping buff creation: {buffName} (amount is 0)`, {
        buffName: trTag('itm', buff.name),
      }),
    });
    return;
  }

  let logParts: Translatable[] = [
    tr(`Attempting to create buff: {buffName} ({amount} [[{amount} | 1 : stack | stacks]])`, {
      buffName: trTag('itm', buff.name),
      amount: `<num>${amount}</num>`,
    }),
  ];

  // Find all intercepting effects across all buffs. An interceptor matches the
  // incoming buff when EITHER its `buff` name lines up OR its `statFilter`
  // resolves to a non-zero contribution from the incoming buff. At least one
  // of those criteria must be set; an entry with neither matches nothing.
  // Walks the indexed subset that actually carries interceptBuffEffects rather than
  // the whole buff list. This runs on every buff application, so on a heavy build the
  // old flatMap visited (and allocated an array for) every buff several hundred times
  // a round to find the handful that intercept. Index order is entity.buffs order, so
  // the priority sort below sees the same sequence and ties resolve identically.
  const allInterceptors: {
    buff: Buff;
    interceptor: NonNullable<Buff['interceptBuffEffects']>[number];
  }[] = [];
  for (const b of options?.instant ? [] : getBuffIndexes(entity).interceptBuff) {
    const effects = b.interceptBuffEffects;
    if (effects === undefined) continue;
    for (const interceptor of effects) {
      if (interceptorMatches(interceptor, buff, amount, entity, opponent)) {
        allInterceptors.push({ buff: b, interceptor });
      }
    }
  }

  // Sort by priority of the containing buff
  allInterceptors.sort((a, b) => compareBuffPriority(a.buff, b.buff));

  // Split into blockers (a `blockAmount` removes some of the incoming stacks before
  // the buff is applied) and pure listeners (react without blocking).
  const blockerInterceptors = allInterceptors.filter(
    ({ interceptor }) => interceptor.blockAmount !== undefined,
  );
  const listenerInterceptors = allInterceptors.filter(
    ({ interceptor }) => interceptor.blockAmount === undefined,
  );

  const slots = getTechniqueSlots(entity.realm);

  // Each interceptor now fires ONCE for the whole application instead of once per
  // stack. `handled` is the number of stacks this interceptor accounts for (the
  // blocked count for a blocker, or the stacks being applied for a listener); it is
  // exposed to the downstream effects as `intercepted` so they can scale per stack.
  const runInterceptor = (containingBuff: Buff, effects: BuffEffect[], handled: number) => {
    if (logParts.length) {
      createLog({ combatState, entity, path, message: trConcat(logParts) });
      createLog({
        combatState,
        entity,
        path,
        message: tr('Triggering intercepting buff effects'),
      });
      logParts = [];
    }

    executeBuff(
      effects,
      containingBuff,
      entity,
      opponent,
      combatState,
      parentBuffs,
      { original: {}, context: { intercepted: handled } },
      path,
    );
  };

  let intercepted = 0;
  const runBlockers = (afterAmplifiers: boolean) => {
    for (const { buff: interceptorBuff, interceptor } of blockerInterceptors) {
      if ((interceptor.afterAmplifiers ?? false) !== afterAmplifiers) continue;
      if (amount <= 0) break;

      // Re-find the live instance: an earlier blocker's effects may have mutated the
      // buff list. Skip if the buff is gone, spent, or in the parent chain (loop guard).
      const actualBuff = entity.buffs.find((e) =>
        interceptorBuff.uniqueId
          ? e.uniqueId === interceptorBuff.uniqueId
          : e.name === interceptorBuff.name,
      );
      if (!actualBuff || actualBuff.stacks <= 0 || parentBuffs.includes(actualBuff.name)) {
        createLog({
          combatState,
          entity,
          path,
          message: !actualBuff
            ? tr(`Interception by {interceptorName} stopped: buff not present on entity`, {
                interceptorName: trTag('itm', interceptorBuff.name),
              })
            : actualBuff.stacks <= 0
              ? tr(`Interception by {interceptorName} stopped: buff has no stacks remaining`, {
                  interceptorName: trTag('itm', interceptorBuff.name),
                })
              : tr(
                  `Interception by {interceptorName} stopped: buff is in parent chain (loop prevention)`,
                  { interceptorName: trTag('itm', interceptorBuff.name) },
                ),
        });
        continue;
      }

      // `incoming` is the remaining stack count this blocker sees.
      const blockVars = getVariablesFromEntity(entity, opponent).child({
        ...actualBuff.storedValues,
        ...actualBuff.internalState,
        stacks: actualBuff.stacks,
        incoming: amount,
      });
      const blocked = Math.max(
        0,
        Math.min(amount, Math.floor(evaluateScaling(interceptor.blockAmount!, blockVars, slots))),
      );
      if (blocked <= 0) continue;

      runInterceptor(actualBuff, interceptor.effects, blocked);

      amount -= blocked;
      intercepted += blocked;
    }
  };
  runBlockers(false);

  if (logParts.length === 0) {
    logParts = [
      tr(`Continuing to create buff: {buffName} ({amount} [[{amount} | 1 : stack | stacks]])`, {
        buffName: trTag('itm', buff.name),
        amount: `<num>${amount}</num>`,
      }),
    ];
  }

  if (intercepted > 0) {
    const interceptorNames = [...new Set(blockerInterceptors.map(({ buff }) => buff.name))];
    logParts.push(
      tr(` ({intercepted} stacks intercepted by {interceptorNames})`, {
        intercepted: `<num>${intercepted}</num>`,
        interceptorNames: interceptorNames.map((name) => `<itm>${name}</itm>`).join(', '),
      }),
    );
  }

  if (amount === 0) {
    createLog({ combatState, entity, path, message: trConcat(logParts) });
    return;
  }

  // Apply buff amplifiers (modify stack count before creation)
  const amplifierResult = options?.instant
    ? { modifiedAmount: amount }
    : applyBuffAmplifiers(buff, amount, entity, opponent, combatState, parentBuffs, path);
  amount = amplifierResult.modifiedAmount;
  // React to production while the amplified stacks are still available to growing plants.
  if (!options?.instant && amount > 0) {
    triggerEffects(
      'beforeApplyBuff.' + buff.name,
      entity,
      opponent,
      combatState,
      parentBuffs,
      undefined,
      undefined,
      path,
      buff,
    );
  }
  runBlockers(true);

  if (amount === 0) {
    createLog({ combatState, entity, path, message: trConcat(logParts) });
    return;
  }

  // Pure listeners fire once with `intercepted` = the (post-block, post-amplifier)
  // stacks actually being applied, so their effects scale per stack gained.
  for (const { buff: listenerBuff, interceptor } of listenerInterceptors) {
    if (parentBuffs.includes(listenerBuff.name)) continue;
    const actualBuff = entity.buffs.find((e) =>
      listenerBuff.uniqueId ? e.uniqueId === listenerBuff.uniqueId : e.name === listenerBuff.name,
    );
    if (!actualBuff || actualBuff.stacks <= 0) continue;
    runInterceptor(actualBuff, interceptor.effects, amount);
  }

  if (logParts.length === 0) {
    logParts = [
      tr(`Continuing to create buff: {buffName} ({amount} [[{amount} | 1 : stack | stacks]])`, {
        buffName: trTag('itm', buff.name),
        amount: `<num>${amount}</num>`,
      }),
    ];
  }

  // If buff allows multiple instances, always create a new one instead of combining
  // Exception: if targetUniqueId is provided, we're modifying a specific instance
  const shouldCreateNewInstance = buff.allowMultipleInstances === true && !targetUniqueId;
  const existing = targetUniqueId
    ? entity.buffs.find((e) => e.uniqueId === targetUniqueId)
    : shouldCreateNewInstance
      ? undefined
      : entity.buffs.find((e) => e.name === buff.name);

  // Re-finds the existing buff inside a mutateCombatEntity callback (dev mode creates new copies)
  const findExisting = (buffs: typeof entity.buffs) =>
    targetUniqueId
      ? buffs.find((b) => b.uniqueId === targetUniqueId)
      : buffs.find((b) => b.name === buff.name);
  let createdBuff: Buff | undefined;

  let actualStacksAdded = amount;
  if (existing) {
    if (!existing.canStack) {
      logParts.push(tr(` (Buff already exists and cannot stack. No stacks added.)`));
    } else {
      const originalStacks = existing.stacks;
      let newStacks = stackMode === 'replace' ? amount : originalStacks + amount;
      if (existing.maxStacks && newStacks > existing.maxStacks) {
        newStacks = existing.maxStacks;
      }
      actualStacksAdded = newStacks - originalStacks;
      // On replace, the new stacks own their enhancement outright; on add, blend
      // the incoming enhancement into the existing stacks by weight.
      const newEnhancement =
        stackMode === 'replace'
          ? enhancement
          : Math.floor(
              ((existing.enhancement ?? 0) * originalStacks + enhancement * actualStacksAdded) /
                newStacks,
            );

      mutateCombatEntity(entity, (e) => {
        const ex = findExisting(e.buffs);
        if (ex) {
          ex.stacks = newStacks;
          ex.enhancement = newEnhancement;
          if (applicationEntity) ex.applicationEntity = applicationEntity;
        }
      });

      logParts.push(
        tr(` Added {actualStacksAdded} stacks to existing buff (Total: {totalStacks})`, {
          actualStacksAdded: `<num>${actualStacksAdded}</num>`,
          totalStacks: `<num>${newStacks}</num>`,
        }),
      );
    }

    // Refresh guardian HP for existing guardian buffs (even if !canStack)
    if (buff.guardianIntercept?.maxHp) {
      const { maxHp: newMaxHp, didCrit } = calculateGuardianMaxHp(
        buff,
        entity,
        opponent,
        enhancement,
        applicationEntity,
      );
      const oldMaxHp = existing.guardianMaxHp ?? 0;
      const oldHp = existing.guardianHp ?? 0;
      const refreshMode = buff.guardianIntercept.refreshMode ?? 'refresh';

      // For a canStack:true guardian, the per-stack HP is added once per stack
      // that actually landed on the entity (`actualStacksAdded` already
      // accounts for any maxStacks clamp above). For a canStack:false
      // guardian, the buff stays at one stack but the incoming `amount` still
      // represents "how much damage the hit dealt"; the bulwark's guardian
      // pool should grow by that full amount's worth of HP. Without this, a
      // 90 % hit on a marrowbound bulwark would extend the pool by a single
      // per-stack share instead of 90 shares. See issue #8775.
      const hpDelta = !buff.canStack ? newMaxHp * amount : newMaxHp * actualStacksAdded;

      let nextMaxHp: number;
      let nextHp: number;
      if (refreshMode === 'extend') {
        nextHp = oldHp + hpDelta;
        nextMaxHp = Math.max(oldMaxHp, nextHp);
      } else {
        nextMaxHp = Math.max(oldMaxHp, hpDelta);
        nextHp = nextMaxHp;
      }

      mutateCombatEntity(entity, (e) => {
        const ex = findExisting(e.buffs);
        if (ex) {
          ex.guardianMaxHp = nextMaxHp;
          ex.guardianHp = nextHp;
        }
      });

      const guardianParts: Translatable[] = [
        refreshMode === 'extend'
          ? tr(` Guardian Extended: {hp}/{maxHp} HP`, {
              hp: `<num>${formatNumber(nextHp)}</num>`,
              maxHp: `<num>${formatNumber(nextMaxHp)}</num>`,
            })
          : tr(` Guardian Refreshed: {maxHp} HP`, {
              maxHp: `<num>${formatNumber(nextMaxHp)}</num>`,
            }),
      ];
      if (didCrit) {
        guardianParts.push(tr(' (Critical!)'));
      }
      if (refreshMode === 'refresh') {
        if (newMaxHp > oldMaxHp) {
          guardianParts.push(
            tr(` (Upgraded from {oldMaxHp})`, {
              oldMaxHp: `<num>${formatNumber(oldMaxHp)}</num>`,
            }),
          );
        } else if (newMaxHp < oldMaxHp) {
          guardianParts.push(
            tr(` (Kept existing {oldMaxHp} over new {newMaxHp})`, {
              oldMaxHp: `<num>${formatNumber(oldMaxHp)}</num>`,
              newMaxHp: `<num>${formatNumber(newMaxHp)}</num>`,
            }),
          );
        }
      }
      logParts.push(...guardianParts);
    } else if (!existing.canStack) {
      // Non-guardian buff that can't stack - nothing more to do
      createLog({ combatState, entity, path, message: trConcat(logParts) });
      return;
    }
  } else {
    // Spread combatImage so the new buff instance owns an extensible copy.
    // Without this, buffs created from frozen data definitions (React Compiler
    // deep-freezes imported objects in dev) share the original combatImage by
    // reference, causing later mutations (executeBuff setting animations,
    // clearAnimations resetting them) to throw "Cannot add property" errors
    // mid-combat.
    const newbuff = {
      ...buff,
      enhancement,
      // Separate instances represent separate applications with their own lifetime
      // and state. Keep the originating reaction chain when their effects run on
      // later actions, rather than letting each tick restart that chain. Combined
      // stack pools have multiple independent origins and do not inherit one
      // application's guard for the lifetime of the entire pool.
      _effectParents: buff.allowMultipleInstances ? [...parentBuffs] : undefined,
      combatImage: buff.combatImage
        ? { ...buff.combatImage, animations: [...(buff.combatImage.animations ?? [])] }
        : undefined,
    };
    createdBuff = newbuff;
    // Populate the static-hash cache so calculateCombatEntityHash skips the
    // per-call string-hashing of name/flag/buffType/stats/condition.
    if (newbuff._staticHash === undefined) {
      newbuff._staticHash = computeBuffStaticHash(newbuff);
    }
    newbuff.stacks = amount;
    // Generate unique ID for this buff instance (for React keys)
    newbuff.uniqueId =
      buff.allowMultipleInstances || options?.freshIdentity ? generateBuffId() : buff.name;

    if (newbuff.maxStacks && newbuff.stacks > newbuff.maxStacks) {
      actualStacksAdded = newbuff.maxStacks;
      newbuff.stacks = newbuff.maxStacks;
    }

    // A canStack:false buff must always sit at one stack, even on the very
    // first creation. Without this, the marrowbound bulwark inherits the
    // incoming `amount` as its stack count (e.g. 3 stacks on a 3 % damage
    // hit) and is then stuck at that value, because subsequent applications
    // are blocked by the canStack guard. See issue #8775.
    if (!buff.canStack && buff.guardianIntercept?.maxHp && newbuff.stacks !== 1) {
      actualStacksAdded = 1;
      newbuff.stacks = 1;
    }

    if (applicationEntity) {
      newbuff.applicationEntity = applicationEntity;
    }

    // Evaluate stored variable expressions if defined
    if (buff.storedVariables) {
      // For debuffs (when applicationEntity provided), evaluate from SOURCE context
      // For self-buffs, evaluate from buff holder context
      const evalContext = buffEvalScope(entity, opponent, applicationEntity);

      // Evaluate each stored variable expression and merge with existing storedValues
      if (!newbuff.storedValues) {
        newbuff.storedValues = {};
      }

      for (const [key, expression] of Object.entries(buff.storedVariables)) {
        try {
          newbuff.storedValues[key] = evalExp(expression, evalContext);
        } catch (error) {
          console.error(
            `Error evaluating stored variable '${key}' with expression '${expression}':`,
            error,
          );
          newbuff.storedValues[key] = 0;
        }
      }
    }

    // Initialize internal state from initialState expressions if defined
    if (buff.initialState) {
      const evalContext = buffEvalScope(entity, opponent, applicationEntity);

      // Initialize internalState object
      newbuff.internalState = {};

      for (const [key, expression] of Object.entries(buff.initialState)) {
        try {
          newbuff.internalState[key] = evalExp(expression, evalContext);
        } catch (error) {
          console.error(
            `Error evaluating initial state '${key}' with expression '${expression}':`,
            error,
          );
          newbuff.internalState[key] = 0;
        }
      }
    }

    // Seed or override internal state from the applying effect's context (e.g.
    // capturing the absorbed damage amount into the new buff at creation). Spread
    // first so a buff definition's shared internalState object is never mutated.
    if (initialStateOverride) {
      newbuff.internalState = { ...(newbuff.internalState ?? {}) };
      for (const key in initialStateOverride) {
        newbuff.internalState[key] = initialStateOverride[key];
      }
    }

    // Initialize guardian HP from guardianIntercept.maxHp scaling
    if (buff.guardianIntercept?.maxHp) {
      const { maxHp, didCrit } = calculateGuardianMaxHp(
        buff,
        entity,
        opponent,
        enhancement,
        applicationEntity,
      );

      // For a canStack:true guardian the stack count already captures the
      // full incoming amount, so `maxHp` is one stack's worth and the new
      // pool should equal `amount * maxHp`. For a canStack:false guardian
      // we just clamped stacks to 1 above, but the incoming `amount` is the
      // real "how much damage was dealt" signal and the bulwark pool should
      // still grow by that full amount's worth of HP. Without this, a 90 %
      // marrowbound hit lands a bulwark at 1 stack with only 1 share of HP.
      // See issue #8775.
      const totalMaxHp = maxHp * amount;

      newbuff.guardianHp = totalMaxHp;
      newbuff.guardianMaxHp = totalMaxHp;

      const guardianParts: Translatable[] = [
        tr(` Guardian Created: {maxHp} HP`, {
          maxHp: `<num>${formatNumber(totalMaxHp)}</num>`,
        }),
      ];
      if (didCrit) {
        guardianParts.push(tr(' (Critical!)'));
      }
      logParts.push(...guardianParts);
    }

    let evicted: Buff | undefined;
    withBuffIndexPatch(
      entity,
      () =>
        mutateCombatEntity(
          entity,
          (e) => {
            // Enforce a cap on concurrent independent instances. When at the cap, evict
            // the existing instance with the least health (guardianHp, else stacks).
            if (shouldCreateNewInstance && buff.maxInstances) {
              const instances = e.buffs.filter((b) => b.name === buff.name);
              if (instances.length >= buff.maxInstances) {
                let weakest = instances[0];
                for (const inst of instances) {
                  if ((inst.guardianHp ?? inst.stacks) < (weakest.guardianHp ?? weakest.stacks)) {
                    weakest = inst;
                  }
                }
                const idx = e.buffs.indexOf(weakest);
                if (idx !== -1) {
                  e.buffs.splice(idx, 1);
                  evicted = weakest;
                }
              }
            }
            e.buffs.push(newbuff);
          },
          true,
        ),
      (add, remove) => {
        if (evicted !== undefined) remove(evicted);
        add(newbuff);
      },
      'createBuff',
    );
    logParts.push(
      tr(` Created new buff with {actualStacksAdded} stacks{independentInstance}`, {
        actualStacksAdded: `<num>${actualStacksAdded}</num>`,
        independentInstance: shouldCreateNewInstance ? tr(' (independent instance)') : '',
      }),
    );
  }

  if (!silent) {
    entity.messages.push({
      id: getNextMessageId(),
      text: tr('+{actualStacksAdded} {buff_name}', {
        actualStacksAdded: actualStacksAdded,
        buff_name: buff.name,
      }),
      bindPoint: 'buff',
      color: 'white',
      lifetime: messageDuration,
    });
    animations.push('buff');
  }

  if (buff.applicationEntity) {
    createLog({
      combatState,
      entity: opponent,
      path,
      message: trConcat(logParts),
      effects: {
        source: buff.name,
        buffsInflicted: { [buff.name]: actualStacksAdded },
      },
    });
  } else {
    createLog({
      combatState,
      entity,
      path,
      message: trConcat(logParts),
      effects: {
        source: buff.name,
        buffsCreated: { [buff.name]: actualStacksAdded },
      },
    });
  }

  // Handle onStackGainEffects: run immediately after stack modification
  if (!options?.instant && buff.onStackGainEffects && buff.onStackGainEffects.length > 0) {
    // Find the buff instance that was just modified/created
    const buffInstance = findExisting(entity.buffs);
    if (buffInstance && buffInstance.stacks > 0 && buffInstance.onStackGainEffects?.length) {
      executeBuff(
        buffInstance.onStackGainEffects,
        buffInstance,
        entity,
        opponent,
        combatState,
        parentBuffs,
        undefined,
        path,
      );
    }
  }

  if (!options?.instant) {
    triggerEffects(
      'createBuff.' + buff.name,
      entity,
      opponent,
      combatState,
      parentBuffs,
      undefined,
      undefined,
      path,
      createdBuff ?? findExisting(entity.buffs) ?? buff,
    );
  }
};
