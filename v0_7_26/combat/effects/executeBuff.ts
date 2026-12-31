import { roundDamageUp } from '../../util/roundDamageUp';
import { executingBuffMessage } from '../combatLogMessages';
import {
  activeVfxModifiers,
  buffVisualEffects,
  projectedBuffTechnique,
  buffVfxEmitter,
  queueEmitterVfx,
} from '../presentationVfx';
import { markStatSnapshotBoundary } from '../../util/statSnapshotScope';
import {
  BuffEffect,
  Buff,
  CombatEntity,
  TechniqueEffectCondition,
  TriggerSourceBuffReference,
} from '../../types';
import { BuffTriggerData, executeBuffFunc, registerExecuteBuffFunc } from './executeBuffRef';
import { techniquePriorities } from '../../types/technique';
import { Scaling } from '../../types/stat';
import { calculateHits } from '../../util/calculateHits';
import { calculatePower, getEnhancementMultiplier } from '../../util/calculatePower';
import {
  type BuffScope,
  CombatVariables,
  DeferredCombatVariables,
} from '../../util/combatVariables';
import { VariableScope, readVar } from '../../util/variableScope';
import { evaluateCondition, InventoryConditionContext } from '../../util/evaluateCondition';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import {
  evaluateDamageScaling,
  evaluateScaling,
  evaluateDefensiveScaling,
  evaluateInitialState,
  isMaxHealthBasedScaling,
} from '../../util/evaluateScaling';
import { flag } from '../../util/flag';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getBuffEffectsPriority } from '../../util/getTechniquePriority';
import { getTypeValueFromVariables } from '../../util/getTypeValueFromVariables';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { findBuffInstance } from '../../util/findBuffInstance';
import { computePartyHp, getPartyTargets } from '../../util/partyGroup';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat, trTag } from '../../util/translation';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { CurrentCombatState } from '../../types/combat';
import { getNextMessageId, messageDuration, createLog } from '../utils';
import { barrier } from './barrier';
import { consumeBuff } from './consumeBuff';
import { createBuff } from './createBuff';
import { damageSelf } from './damageSelf';
import { dealDamage } from './dealDamage';
import { heal } from './heal';
import { giveTemporaryHealth } from './giveTemporaryHealth';
import { repair } from './repairGuardian';
import { toxicity } from './toxicity';
import { restoreDroplets } from './restoreDroplets';
import { pickInventoryStackForName, recordConsumption } from '../pillTracking';
import { triggerEffects } from './triggerEffects';
import { buffUsageTriggerKey, usageTriggerKey } from '../../util/triggerKeys';
import {
  beginDeferredEffectScope,
  endDeferredEffectScope,
  enqueueDeferredBuffExecution,
} from './deferredEffects';

// Builds the variable scope a buff's effect expressions read. Everything is
// resolved ON DEMAND and nothing is materialised: the scope is a hierarchical
// layer over the buff holder's lazy CombatVariables, so a loop over many stacked
// buffs shares that entity's per-generation stat memo. The only up-front work is
// the immediate keys (stacks / stored values / internal state / trigger context)
// plus, for debuffs, the applier's buff-stack counts, both cheap (no stat maths).
//
//  - `power` / `artefactpower` are custom evaluators (buff power is
//    calculatePower(base + affinity + boost); artefactpower is enhancement-scaled),
//    computed the first time they are read.
//  - `target` is a child scope pointing at the applier (debuff) or opponent
//    (self-buff), so its stats resolve on that entity's own shared memo.
//  - `holder` always points at the entity carrying the buff, including when
//    the primary scope is the applier of an opponent-applied debuff.
//  - `original` (trigger context) is a child scope over the captured record.
const createBuffVariables = (
  baseEntity: CombatEntity,
  source: CombatEntity,
  target: CombatEntity,
  buff: Buff,
  combatState: CurrentCombatState,
  triggerData?: BuffTriggerData,
): CombatVariables => {
  // No opponent is passed: the opponent only attaches a default `target`, which
  // we override with an explicit child scope below. Keying on the source alone
  // lets every buff in a stacked loop share one stat memo while it is unchanged.
  const cv = getVariablesFromEntity(baseEntity);

  const overrides: Record<string, number> = { stacks: Math.max(1, buff.stacks ?? 0) };
  Object.assign(
    overrides,
    buff.additionalVariables ?? {},
    buff.storedValues ?? {},
    buff.internalState ?? {},
    triggerData?.context ?? {},
  );
  if (triggerData?.triggeringBuff) {
    overrides.triggeringStacks = triggerData.triggeringBuff.stacks;
    if (triggerData.triggeringBuff.buffType) {
      overrides[`triggeringBuffType_${flag(triggerData.triggeringBuff.buffType)}`] = 1;
    }
  }

  const isDebuff = baseEntity !== source;
  if (isDebuff) {
    // A debuff's expressions reference the APPLIER's buff-stack counts, not the
    // holder's. Cheap to seed (a buff-count loop, no stat maths).
    for (const b of source.buffs) {
      overrides[b.name] = 0;
      overrides[flag(b.name)] = 0;
      if (b.flag) overrides[flag(b.flag)] = 0;
    }
    for (const b of source.buffs) {
      if (b.stacks <= 0) continue;
      const buffName = b.name;
      const flagName = flag(b.name);
      overrides[buffName] = (overrides[buffName] ?? 0) + b.stacks;
      if (flagName !== buffName) {
        overrides[flagName] = (overrides[flagName] ?? 0) + b.stacks;
      }
      if (b.flag && b.flag !== buffName && b.flag !== flagName) {
        overrides[flag(b.flag)] = (overrides[flag(b.flag)] ?? 0) + b.stacks;
      }
    }
  }

  // Reference to the scope, captured by the power evaluator so affinity/boost are
  // read through the same layered scope an expression would use. Assigned before
  // any evaluator can run (evaluators fire only on read).
  let scope: CombatVariables;

  const evaluators = new Map<string, () => number | undefined>();
  evaluators.set('power', () => {
    const basePower = baseEntity.stats.power;
    const rawPower = cv.get('power') ?? basePower;
    return calculatePower({
      basePower,
      enhancement: buff.enhancement ?? 0,
      buffPower: rawPower - basePower,
      affinityMult: getTypeValueFromVariables(
        scope,
        'Affinity',
        getTechniqueTypes(buff),
        buff.noneType,
      ),
      boostMult: getTypeValueFromVariables(scope, 'Boost', getTechniqueTypes(buff), buff.noneType),
      masteryMult: 0,
    });
  });
  evaluators.set('artefactpower', () => {
    const raw = cv.get('artefactpower');
    if (raw === undefined) return undefined;
    return raw * (1 + getEnhancementMultiplier(buff.enhancement ?? 0));
  });

  let partyHp: { min: number; max: number; average: number } | undefined;
  let partyHpComputed = false;
  const getPartyHp = () => {
    if (!partyHpComputed) {
      partyHp = computePartyHp(baseEntity, combatState);
      partyHpComputed = true;
    }
    return partyHp;
  };
  evaluators.set('min_party_hp', () => getPartyHp()?.min);
  evaluators.set('max_party_hp', () => getPartyHp()?.max);
  evaluators.set('average_party_hp', () => getPartyHp()?.average);

  const childScopes = new Map<string, VariableScope>();
  // `target` shares the applier/opponent entity's own lazy CombatVariables, so its
  // stats/resources resolve on that entity's cached memo, computed on demand.
  const targetEntity = isDebuff ? source : target;
  childScopes.set('target', getVariablesFromEntity(targetEntity));
  childScopes.set('holder', getVariablesFromEntity(source));
  if (triggerData?.original) {
    childScopes.set('original', triggerData.original);
  }

  scope = cv.derive({ overrides, evaluators, childScopes });
  return scope;
};

const resolveBuffReference = (
  reference: Buff | TriggerSourceBuffReference,
  triggeringBuff: Buff | undefined,
): Buff | undefined => {
  if ('name' in reference) return reference;
  return triggeringBuff;
};

const executeBuffImpl = (
  effects: BuffEffect[],
  buff: Buff,
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  triggerData?: BuffTriggerData,
  parentPath?: string,
) => {
  const path = `${parentPath ?? 'combat'}.buff.${buff.name}`;
  if (effects.length === 0) {
    return;
  }

  // Delayed effects retain their origin in the recursion guard. Otherwise a
  // Corroding tick can provoke Frostbite, which the Shroud absorbs into another
  // Corroding instance, multiplying the deferred damage on every technique.
  const newParentBuffs = [...parentBuffs, ...(buff._effectParents ?? []), buff.name];

  // Pin the stacks value at the start of this execution. PROD's mutateCombatEntity
  // mutates buff objects in place, so when an `add` effect increments the stacks
  // mid-loop, the buff parameter's stacks updates with it. Subsequent conditions
  // read through that parameter and would then see the post-increment value,
  // which lets Effect 5 (consume when stacks == 3) fire after Effect 4 (add
  // when stacks < 3) bumps stacks from 2 to 3, collapsing the cycle and
  // skipping Cycle 3 entirely (Remnant Cycle buff, see issue #9055).
  const initialStacks = buff.stacks ?? 0;

  createLog({
    combatState,
    entity: source,
    path,
    message: executingBuffMessage(buff.name),
  });

  // Create deferred variables - stacks/storedValues/internalState are immediate,
  // full entity variables are computed on first access to any other key.
  //
  // The scope itself is deferred too: most executions run one effect that reads no
  // variable at all, and building the scope eagerly was allocating three
  // CombatVariables, two Maps and five closures for each of them.
  const baseEntity = buff.applicationEntity ?? source;
  const variables = new DeferredCombatVariables(() =>
    createBuffVariables(baseEntity, source, target, buff, combatState, triggerData),
  );

  const inventoryContext: InventoryConditionContext | undefined = combatState.inventoryItems
    ? {
        inventoryItems: combatState.inventoryItems,
        pillTracking: combatState.pillTracking ?? {},
      }
    : undefined;

  let allyVariables: VariableScope[] | undefined;
  const evaluateEffectCondition = (condition: TechniqueEffectCondition) => {
    if (!('target' in condition) || condition.target !== 'ally') {
      return evaluateCondition(condition, variables, initialStacks, inventoryContext);
    }
    allyVariables ??= getPartyTargets(source, combatState).map((ally) =>
      getVariablesFromEntity(ally),
    );
    return evaluateCondition(condition, variables, initialStacks, inventoryContext, allyVariables);
  };

  if (
    buff.condition &&
    !evaluateCondition(buff.condition, variables, initialStacks, inventoryContext)
  ) {
    if (source.entityType === 'Player') {
      combatState.previewCallbacks?.onBuffFailed(buff);
    }

    if (buff.removeOnConditionFailed) {
      consumeBuff(
        buff.name,
        9999999999999,
        source,
        target,
        false,
        combatState,
        true,
        newParentBuffs,
        path,
      );
    }

    if (buff.condition.kind === 'buff') {
      const buffName = buff.condition.buff === 'self' ? buff.name : buff.condition.buff.name;
      const mode: Translatable =
        buff.condition.mode === 'more'
          ? tr('Insufficient')
          : buff.condition.mode === 'equal'
            ? tr('Mismatching')
            : tr('Excessive');
      const failureText: Translatable = tr('{mode} {buffName}', {
        mode,
        buffName: trTag('itm', buffName),
      });
      source.messages.push({
        id: getNextMessageId(),
        text: failureText,
        bindPoint: 'buff',
        color: '#cf7713',
        lifetime: messageDuration,
      });
      source.animations.push('failedTechnique');
      // Log failed technique
      createLog({
        combatState,
        entity: source,
        path,
        message: tr(`Failed: {text}`, { text: failureText }),
      });
    }
    return;
  }

  // Determine animation priority based on buff effects
  const priorityNumber = getBuffEffectsPriority(effects);
  const priorityAnimation = techniquePriorities[priorityNumber];

  if (buff.combatImage) {
    buff.combatImage.animations = ['bump'];
  }

  const animations =
    buff.combatImage && !buff.combatImage.animateOnEntity
      ? buff.combatImage!.animations!
      : source.animations;

  // Add the priority animation to trigger the correct image swap in AvatarComponent
  if (priorityAnimation) {
    animations.push(priorityAnimation);
  }

  /**
   * Logs a step-by-step breakdown of how a Scaling value was evaluated.
   * Only emits a log when there are multiple contributing components (stat, eqn, hits, etc.).
   */
  const logScalingBreakdown = (
    scaling: Scaling,
    hits: number,
    vars: VariableScope,
    defensiveScaling = false,
    roundUp = false,
  ) => {
    const hasComponents = !!(
      scaling.stat ||
      scaling.scaling ||
      scaling.eqn ||
      scaling.customScaling ||
      scaling.multiplier ||
      scaling.additiveEqn ||
      scaling.isItem ||
      scaling.scalesWithCharisma ||
      hits > 1
    );
    if (!hasComponents) return;

    const parts: Translatable[] = [];
    const roundAccumulatedPower = roundUp ? roundDamageUp : Math.floor;
    let accumulatedPower: number;

    if (scaling.stat) {
      const statVal = readVar(vars, String(scaling.stat)) ?? 1;
      if (scaling.value === 1) {
        accumulatedPower = statVal;
        parts.push(
          tr(`{stat}: <num>{val}</num>`, {
            stat: String(scaling.stat),
            val: Math.floor(statVal),
          }),
        );
      } else {
        accumulatedPower = scaling.value * statVal;
        parts.push(
          tr(`<num>{base}</num> × {stat} (<num>{val}</num>) = <num>{res}</num>`, {
            base: scaling.value,
            stat: String(scaling.stat),
            val: Math.floor(statVal),
            res: roundAccumulatedPower(accumulatedPower),
          }),
        );
      }

      if (defensiveScaling && (scaling.stat === 'power' || scaling.stat === 'artefactpower')) {
        const vitalityMultiplier = readVar(vars, 'vitalityMultiplier') || 1;
        if (vitalityMultiplier !== 1) {
          accumulatedPower *= vitalityMultiplier;
          parts.push(
            tr(`× vitality multiplier (<num>{multiplier}x</num>) = <num>{res}</num>`, {
              multiplier: vitalityMultiplier,
              res: roundAccumulatedPower(accumulatedPower),
            }),
          );
        }

        const defensivePowerMultiplier = readVar(vars, 'defensivePowerMultiplier') || 1;
        if (defensivePowerMultiplier !== 1) {
          accumulatedPower *= defensivePowerMultiplier;
          parts.push(
            tr(`× defensive power multiplier (<num>{multiplier}x</num>) = <num>{res}</num>`, {
              multiplier: defensivePowerMultiplier,
              res: roundAccumulatedPower(accumulatedPower),
            }),
          );
        }
      }
    } else {
      accumulatedPower = scaling.value;
      parts.push(tr(`Base: <num>{base}</num>`, { base: scaling.value }));
    }

    if (scaling.scaling) {
      const scalingKey = String(scaling.scaling);
      const scalingVal = readVar(vars, scalingKey) ?? readVar(vars, flag(scalingKey)) ?? 0;
      accumulatedPower *= scalingVal;
      parts.push(
        tr(`× {key} (<num>{val}</num> stacks) = <num>{res}</num>`, {
          key: scalingKey,
          val: Math.floor(scalingVal),
          res: roundAccumulatedPower(accumulatedPower),
        }),
      );
    }

    if (scaling.eqn) {
      const eqnVal = evalExpNoFloor(scaling.eqn, vars);
      accumulatedPower *= eqnVal;
      parts.push(
        tr(`× ({eqn}) = <num>{res}</num>`, {
          eqn: scaling.eqn,
          res: roundAccumulatedPower(accumulatedPower),
        }),
      );
    }

    if (scaling.isItem) {
      const itemMult = 1 + (readVar(vars, 'itemEffectiveness') ?? 0) * 0.01;
      accumulatedPower *= itemMult;
      parts.push(
        tr(`× item effectiveness (<num>{val}</num>) = <num>{res}</num>`, {
          val: Math.floor(readVar(vars, 'itemEffectiveness') ?? 0),
          res: roundAccumulatedPower(accumulatedPower),
        }),
      );
    }

    if (scaling.scalesWithCharisma) {
      const charismaMult = readVar(vars, 'charismaMultiplier') ?? 1;
      const pivot = scaling.charismaScalingPivot ?? 0;
      accumulatedPower = pivot + (accumulatedPower - pivot) * charismaMult;
      parts.push(
        tr(`× Charisma (<num>{val}%</num>) = <num>{res}</num>`, {
          val: Math.round((charismaMult - 1) * 100),
          res: roundAccumulatedPower(accumulatedPower),
        }),
      );
    }

    if (scaling.customScaling) {
      const csKey = String(scaling.customScaling.scaling);
      const csVal = readVar(vars, csKey) ?? readVar(vars, flag(csKey)) ?? 0;
      accumulatedPower *= 1 + scaling.customScaling.multiplier * csVal;
      const csPct = Math.floor(scaling.customScaling.multiplier * 100);
      parts.push(
        tr(`× +<num>{pct}%</num> per {key} (<num>{val}</num>) = <num>{res}</num>`, {
          pct: String(csPct),
          key: csKey,
          val: Math.floor(csVal),
          res: roundAccumulatedPower(accumulatedPower),
        }),
      );
    }

    if (scaling.multiplier) {
      const multiplier = calculateHits(scaling.multiplier, vars, getTechniqueSlots(source.realm));
      accumulatedPower *= multiplier;
      parts.push(
        tr(`x <num>{multiplier}</num> = <num>{total}</num>`, {
          multiplier: multiplier,
          total: roundAccumulatedPower(accumulatedPower),
        }),
      );
    }

    if (hits > 1) {
      parts.push(
        tr(`<num>{count}</num> hits of <num>{total}</num> each`, {
          count: String(hits),
          total: roundAccumulatedPower(accumulatedPower),
        }),
      );
    }

    createLog({ combatState, entity: source, path, message: trConcat(parts, ' ') });
  };

  const modifiers = activeVfxModifiers(source);
  const visualEffects: BuffEffect[] = [];
  for (const effect of effects) {
    try {
      if (effect.condition) {
        if (!evaluateEffectCondition(effect.condition)) {
          continue;
        }
      }

      if (effect.kind === 'trigger') {
        const slots = getTechniqueSlots(source.realm);
        const count = evaluateScaling(effect.amount, variables, slots);
        const triggerContext = effect.context
          ? Object.fromEntries(
              Object.entries(effect.context).map(([key, scaling]) => [
                key,
                evaluateScaling(scaling, variables, slots),
              ]),
            )
          : undefined;
        for (let i = 0; i < count; i++) {
          triggerEffects(
            effect.triggerKey,
            source,
            target,
            combatState,
            newParentBuffs,
            undefined,
            triggerContext,
            path,
            buff,
          );
        }
      } else if (effect.triggerKey) {
        const blocked = triggerEffects(
          effect.triggerKey,
          source,
          target,
          combatState,
          newParentBuffs,
          undefined,
          undefined,
          path,
          buff,
        );
        if (blocked) {
          // Trigger was blocked by a buff, skip this effect
          continue;
        }
      }

      let effectVariables: BuffScope = variables;

      if (effect.statChanges) {
        const statDeltas: Record<string, number> = {};
        for (const stat in effect.statChanges) {
          const statChange = effect.statChanges[stat];
          statDeltas[stat] =
            (variables.get(stat) ?? 0) +
            evaluateScaling(statChange, variables, getTechniqueSlots(source.realm));
        }
        effectVariables = variables.child(statDeltas);
      }

      const damageChain = effect.kind === 'damage' ? triggerData?.damageChain ?? {} : undefined;
      switch (effect.kind) {
        case 'damage': {
          const hits = effect.hits
            ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
            : 1;
          logScalingBreakdown(effect.amount, hits, effectVariables, false, true);
          for (let hit = 0; hit < hits; hit++) {
            if (hit > 0) markStatSnapshotBoundary();
            dealDamage(
              evaluateDamageScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
              effectVariables,
              source,
              target,
              animations,
              buff.name,
              buff.icon,
              buff.colour ?? 'darkgrey',
              combatState,
              effect.damageType,
              getTechniqueTypes(buff),
              newParentBuffs,
              undefined,
              path,
              effect.amount.stat === 'power' || effect.amount.stat === 'artefactpower',
              buff,
              // Stored/custom damage that is not power-scaled (e.g. Sinew-Bound
              // Wraps' `storedDamage` release) can roll crit without reapplying
              // damage boost and other power-scaled modifiers.
              effect.scalesCrit === true ||
                effect.amount.stat === 'power' ||
                effect.amount.stat === 'artefactpower',
              true,
              triggerData?.damageChain ?? (hit === hits - 1 ? damageChain : undefined),
            );
          }
          break;
        }
        case 'damageSelf':
          logScalingBreakdown(effect.amount, 1, effectVariables, false, true);
          damageSelf(
            evaluateDamageScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
            effectVariables,
            source,
            target,
            effect.damageType,
            combatState,
            buff.name,
            buff.icon,
            buff.colour ?? 'darkgrey',
            newParentBuffs,
            undefined,
            // Track on the buff applier (LIFEFORM in production for prophecy /
            // lifeform thread debuffs); the mark's own damageSelf is the
            // applier's mechanism, not the player's. See issue #8440.
            buff.applicationEntity,
            path,
            buff,
          );
          break;
        case 'syncPartyHp': {
          const averagePartyHp = computePartyHp(source, combatState)?.average;
          if (averagePartyHp === undefined) break;

          const adjustments = [source, ...getPartyTargets(source, combatState)].flatMap(
            (member) => {
              if (member.stats.hp <= 0) return [];

              const memberVariables = getVariablesFromEntity(member);
              const maxHp = memberVariables.get('maxhp') ?? 0;
              if (maxHp <= 0) return [];

              // Round once so damage and healing do not round the same target in opposite directions.
              const targetHp = Math.round(averagePartyHp * maxHp);
              const difference = targetHp - member.stats.hp;
              return difference === 0 ? [] : [{ member, memberVariables, difference }];
            },
          );

          for (const { member, memberVariables, difference } of adjustments) {
            if (difference < 0) {
              damageSelf(
                -difference,
                memberVariables,
                member,
                target,
                'true',
                combatState,
                buff.name,
                buff.icon,
                buff.colour ?? 'darkgrey',
                newParentBuffs,
                undefined,
                buff.applicationEntity,
                path,
                buff,
              );
            } else {
              heal(
                difference,
                member,
                member,
                memberVariables,
                buff.name,
                buff.icon,
                buff.colour ?? 'darkgrey',
                combatState,
                newParentBuffs,
                undefined,
                path,
                false,
                false,
                buff,
                target,
              );
            }
          }
          break;
        }
        case 'heal': {
          const healhits = effect.hits
            ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
            : 1;
          logScalingBreakdown(effect.amount, healhits, effectVariables, true);
          for (let hit = 0; hit < healhits; hit++) {
            if (hit > 0) markStatSnapshotBoundary();
            const healAmount = evaluateDefensiveScaling(
              effect.amount,
              effectVariables,
              getTechniqueSlots(source.realm),
            );
            const healScalesOffPower =
              effect.amount.stat === 'power' || effect.amount.stat === 'artefactpower';
            const affectedByHealingBoost =
              effect.affectedByHealingBoost !== false && !isMaxHealthBasedScaling(effect.amount);
            // The buff owner is the healer for any self-targeted heal emitted by
            // a buff on them, so source is the correct heal `target` (the entity
            // whose stats seed the heal's variable context, see `heal()`). The
            // dispatch's `target` is whoever fired the trigger / the technique's
            // target, which is the enemy in most cases, and would make
            // heal()'s `source !== target && source.stats.hp <= 0` guard
            // incorrectly reject a self heal on a 0-HP buff owner (e.g. the
            // Bleeding Mark takeDamage-true trigger landing while the player is
            // at 0 HP). The guard still correctly rejects cross-entity heals on
            // dead patients when the heal's targeting is party/all, because in
            // that branch the heal `source` is the party member, not source.
            if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
              heal(
                healAmount,
                source,
                source,
                effectVariables,
                buff.name,
                buff.icon,
                buff.colour ?? 'darkgrey',
                combatState,
                newParentBuffs,
                undefined,
                path,
                healScalesOffPower,
                affectedByHealingBoost,
                buff,
                // Pass the dispatch's original target so the `healthHealed`
                // trigger fires with that as the target. Buffs reacting with
                // `damage` (e.g. Sanguine Wrath, the test's heal-wrath) then
                // hit the entity the caster is interacting with instead of the
                // caster themselves.
                target,
              );
            }
            if (effect.targeting === 'party' || effect.targeting === 'all') {
              for (const member of getPartyTargets(source, combatState)) {
                heal(
                  healAmount,
                  member,
                  source,
                  effectVariables,
                  buff.name,
                  buff.icon,
                  buff.colour ?? 'darkgrey',
                  combatState,
                  newParentBuffs,
                  undefined,
                  path,
                  healScalesOffPower,
                  affectedByHealingBoost,
                  buff,
                  // Pass the dispatch's original target as `dispatchTarget` so
                  // that when the buff owner is a member of their own party
                  // (e.g. the player in delve mode), the heal counts as a
                  // self-heal for trigger-routing purposes and any
                  // `healthHealed`/`overHeal` reaction (e.g. Sanguine Wrath)
                  // targets the enemy the caster is interacting with rather
                  // than the overhealer. Without this, `member === source` in
                  // the heal() call sees no dispatchTarget and routes the
                  // trigger back to the overhealer, letting Sanguine Wrath
                  // hit the player instead of the enemy.
                  target,
                );
              }
            }
          }
          break;
        }
        case 'add':
          const addAmount = evaluateScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          if (addAmount > 0) {
            createBuff(
              buff,
              addAmount,
              source,
              target,
              animations,
              buff.enhancement ?? 0,
              combatState,
              false,
              newParentBuffs,
              undefined,
              buff.uniqueId,
              path,
            );
          } else if (addAmount < 0) {
            consumeBuff(
              buff.name,
              addAmount * -1,
              source,
              target,
              false,
              combatState,
              undefined,
              newParentBuffs,
              path,
              buff.uniqueId,
            );
          }
          break;
        case 'barrier': {
          const barrierhits = effect.hits
            ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
            : 1;
          logScalingBreakdown(effect.amount, barrierhits, effectVariables, true);
          for (let hit = 0; hit < barrierhits; hit++) {
            if (hit > 0) markStatSnapshotBoundary();
            const barrierAmount = evaluateDefensiveScaling(
              effect.amount,
              effectVariables,
              getTechniqueSlots(source.realm),
            );
            const barrierScalesOffPower =
              effect.amount.stat === 'power' || effect.amount.stat === 'artefactpower';
            if (effect.targeting === 'enemy') {
              barrier(
                barrierAmount,
                target,
                source,
                effectVariables,
                buff.name,
                buff.icon,
                buff.colour ?? 'darkgrey',
                combatState,
                newParentBuffs,
                undefined,
                path,
                barrierScalesOffPower,
                buff,
              );
            }
            if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
              barrier(
                barrierAmount,
                source,
                target,
                effectVariables,
                buff.name,
                buff.icon,
                buff.colour ?? 'darkgrey',
                combatState,
                newParentBuffs,
                undefined,
                path,
                barrierScalesOffPower,
                buff,
              );
            }
            if (effect.targeting === 'party' || effect.targeting === 'all') {
              for (const member of getPartyTargets(source, combatState)) {
                barrier(
                  barrierAmount,
                  member,
                  target,
                  effectVariables,
                  buff.name,
                  buff.icon,
                  buff.colour ?? 'darkgrey',
                  combatState,
                  newParentBuffs,
                  undefined,
                  path,
                  barrierScalesOffPower,
                  buff,
                );
              }
            }
          }
          break;
        }
        case 'temporaryHealth': {
          const tempHits = effect.hits
            ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
            : 1;
          logScalingBreakdown(effect.amount, tempHits, effectVariables, true);
          for (let hit = 0; hit < tempHits; hit++) {
            if (hit > 0) markStatSnapshotBoundary();
            const tempAmount = evaluateDefensiveScaling(
              effect.amount,
              effectVariables,
              getTechniqueSlots(source.realm),
            );
            const tempScalesOffPower =
              effect.amount.stat === 'power' || effect.amount.stat === 'artefactpower';
            if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
              giveTemporaryHealth(
                tempAmount,
                source,
                target,
                effectVariables,
                buff.name,
                buff.icon,
                buff.colour ?? 'darkgrey',
                combatState,
                newParentBuffs,
                undefined,
                path,
                tempScalesOffPower,
                buff,
              );
            }
            if (effect.targeting === 'party' || effect.targeting === 'all') {
              for (const member of getPartyTargets(source, combatState)) {
                giveTemporaryHealth(
                  tempAmount,
                  member,
                  target,
                  effectVariables,
                  buff.name,
                  buff.icon,
                  buff.colour ?? 'darkgrey',
                  combatState,
                  newParentBuffs,
                  undefined,
                  path,
                  tempScalesOffPower,
                  buff,
                );
              }
            }
          }
          break;
        }
        case 'buffSelf': {
          let buffSelf = resolveBuffReference(effect.buff, triggerData?.triggeringBuff);
          if (!buffSelf) break;
          if (
            effect.inheritGroundPosition &&
            buff.combatImage?.position === 'ground' &&
            buffSelf.combatImage?.position === 'ground'
          ) {
            buffSelf = {
              ...buffSelf,
              combatImage: {
                ...buffSelf.combatImage,
                anchorId: buff.combatImage.anchorId ?? buff.uniqueId ?? buff.name,
              },
            };
          }
          const buffSelfAmount = evaluateScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          const buffSelfInitialState = evaluateInitialState(
            effect.initialState,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
            createBuff(
              buffSelf,
              buffSelfAmount,
              source,
              target,
              animations,
              buffSelf.enhancement ?? buff.enhancement ?? 0,
              combatState,
              effect.silent ?? false,
              newParentBuffs,
              // When the parent buff is itself a debuff (e.g. a thrown concoction
              // like Firecracker Bomb), a buffSelf child is still a debuff from the
              // original applier. Propagate applicationEntity so the child's isItem
              // stats scale off the applier's item effectiveness, not the holder's.
              buffSelf.applicationEntity ?? buff.applicationEntity,
              undefined,
              path,
              buffSelfInitialState,
              effect.mode ?? 'add',
              // A recreated guardian is a new body, including for non-stacking puppets.
              { freshIdentity: !('name' in effect.buff) && !!buffSelf.guardianIntercept },
            );
          }
          if (effect.targeting === 'party' || effect.targeting === 'all') {
            for (const member of getPartyTargets(source, combatState)) {
              createBuff(
                buffSelf,
                buffSelfAmount,
                member,
                target,
                animations,
                buffSelf.enhancement ?? buff.enhancement ?? 0,
                combatState,
                effect.silent ?? false,
                newParentBuffs,
                buffSelf.applicationEntity ?? buff.applicationEntity,
                undefined,
                path,
                buffSelfInitialState,
                effect.mode ?? 'add',
              );
            }
          }
          break;
        }
        case 'consumeSelf': {
          const consumeBuffName =
            effect.buff === 'self'
              ? buff.name
              : typeof effect.buff === 'string'
                ? effect.buff
                : effect.buff.name;
          const consumeSelfAmount = evaluateScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
            consumeBuff(
              consumeBuffName,
              consumeSelfAmount,
              source,
              target,
              effect.silent ?? false,
              combatState,
              undefined,
              newParentBuffs,
              path,
              consumeBuffName === buff.name ? buff.uniqueId : undefined,
            );
          }
          if (effect.targeting === 'party' || effect.targeting === 'all') {
            for (const member of getPartyTargets(source, combatState)) {
              consumeBuff(
                consumeBuffName,
                consumeSelfAmount,
                member,
                target,
                effect.silent ?? false,
                combatState,
                undefined,
                newParentBuffs,
                path,
                consumeBuffName === buff.name ? buff.uniqueId : undefined,
              );
            }
          }
          break;
        }
        case 'defer':
          enqueueDeferredBuffExecution(
            combatState,
            {
              effects: effect.effects,
              buff,
              source,
              target,
              parentBuffs: [...newParentBuffs],
              triggerData,
              parentPath: path,
            },
            effect.scope,
          );
          break;
        case 'buffTarget': {
          const buffTargetAmount = evaluateScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          const buffTargetInitialState = evaluateInitialState(
            effect.initialState,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          // When the executing buff itself has an applicationEntity, it was
          // applied from the other side; target is the opponent of source,
          // which is the original side (applicationEntity). The buffTarget is
          // sending the new buff BACK to the original side, so it is not a
          // debuff from source. Drop the applicationEntity rather than
          // attributing it to source. Without this, an enemy debuff whose
          // effects re-buff the player (Dreambind applies Dream Layer) tags
          // the positive buff with the enemy as applicationEntity and trips
          // the "opponent-applied = affliction" classification in
          // getBuffCategory. See issue #10122.
          const buffTargetApplicationEntity =
            buff.applicationEntity === undefined ? source : undefined;
          // Apply buff to target
          createBuff(
            effect.buff,
            buffTargetAmount,
            target,
            source,
            [],
            buff.enhancement ?? 0,
            combatState,
            false,
            newParentBuffs,
            buffTargetApplicationEntity,
            undefined,
            path,
            buffTargetInitialState,
          );
          // Apply buff to all target's party members
          if (target.party) {
            for (const partyMember of target.party) {
              createBuff(
                effect.buff,
                buffTargetAmount,
                partyMember,
                source,
                [],
                buff.enhancement ?? 0,
                combatState,
                false,
                newParentBuffs,
                buffTargetApplicationEntity,
                undefined,
                path,
                buffTargetInitialState,
              );
            }
          }
          animations.push('debuff');
          break;
        }
        case 'consumeTarget':
          consumeBuff(
            effect.buff.name,
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
            target,
            source,
            false,
            combatState,
            undefined,
            newParentBuffs,
            path,
          );
          break;
        case 'negate':
          consumeBuff(
            buff.name,
            9999999999999,
            source,
            target,
            false,
            combatState,
            true,
            newParentBuffs,
            path,
            buff.uniqueId,
          );
          break;
        case 'multiply':
          const currentBuff = findBuffInstance(source.buffs, buff);
          const multiplyAmount =
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)) *
            (currentBuff?.stacks ?? buff.stacks);
          if (multiplyAmount > 0) {
            createBuff(
              buff,
              Math.floor(multiplyAmount),
              source,
              target,
              animations,
              buff.enhancement ?? 0,
              combatState,
              false,
              newParentBuffs,
              undefined,
              buff.uniqueId,
              path,
            );
          } else if (multiplyAmount < 0) {
            consumeBuff(
              buff.name,
              Math.ceil(multiplyAmount * -1),
              source,
              target,
              false,
              combatState,
              undefined,
              newParentBuffs,
              path,
              buff.uniqueId,
            );
          }
          break;
        case 'merge':
          const sourceMergeStacks = evaluateScaling(
            effect.sourceStacks,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          const targetMergeStacks = evaluateScaling(
            effect.targetStacks,
            effectVariables,
            getTechniqueSlots(source.realm),
          );

          const sourceBuff = effect.sourceBuff ?? buff;
          // Keep the initial conversion budget so refunds cannot extend this loop.
          let stacks = source.buffs.find((b) => b.name === sourceBuff.name)?.stacks ?? 0;
          // `sourceMergeStacks > 0` guards against an infinite loop: a scaling
          // that evaluates to 0 (or negative) would never decrement `stacks`,
          // so the loop would spin forever and hang the game.
          while (sourceMergeStacks > 0 && stacks >= sourceMergeStacks) {
            // Re-read the live stack count before every merge. Creating the target
            // buff can synchronously trigger effects that modify the source buff
            // (for example, Scrap Collector Automaton creates a Metal Fragment
            // when a Metal Shard is gained, which can recursively merge fragments).
            const sourceBuffStacks =
              source.buffs.find((b) => b.name === sourceBuff.name)?.stacks ?? 0;
            if (sourceBuffStacks < sourceMergeStacks) break;

            consumeBuff(
              sourceBuff.name,
              sourceMergeStacks,
              source,
              target,
              false,
              combatState,
              undefined,
              newParentBuffs,
              path,
            );
            createBuff(
              effect.targetBuff,
              targetMergeStacks,
              source,
              target,
              animations,
              buff.enhancement ?? 0,
              combatState,
              false,
              newParentBuffs,
              undefined,
              undefined,
              path,
            );
            stacks -= sourceMergeStacks;
          }
          break;
        case 'restoreDroplets':
          restoreDroplets(
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
            effect.perCombatLimit,
            source,
            effectVariables,
            combatState,
            path,
          );
          break;
        case 'cleanseToxicity':
          toxicity(
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
            source,
            effectVariables,
            combatState,
            path,
          );
          break;
        case 'modifyBuffGroup':
          const modifyEntity = effect.onTarget ? target : source;
          const modifyOther = effect.onTarget ? source : target;
          const allMatchingBuffs = modifyEntity.buffs.filter(
            (e) =>
              e.buffType === effect.group || e.name === effect.group || e.flag === effect.group,
          );
          let matchingBuffs = allMatchingBuffs;
          if (effect.mode === 'highest' && allMatchingBuffs.length > 0) {
            matchingBuffs = [allMatchingBuffs.reduce((a, b) => (a.stacks >= b.stacks ? a : b))];
          } else if (effect.mode === 'lowest' && allMatchingBuffs.length > 0) {
            matchingBuffs = [allMatchingBuffs.reduce((a, b) => (a.stacks <= b.stacks ? a : b))];
          } else if (effect.mode === 'lowestHealth' && allMatchingBuffs.length > 0) {
            matchingBuffs = [
              allMatchingBuffs.reduce((a, b) =>
                (a.guardianHp ?? a.stacks) <= (b.guardianHp ?? b.stacks) ? a : b,
              ),
            ];
          } else if (effect.mode === 'random' && allMatchingBuffs.length > 0) {
            const randomIndex = Math.floor(Math.random() * allMatchingBuffs.length);
            matchingBuffs = [allMatchingBuffs[randomIndex]];
          }
          for (const matchedBuff of matchingBuffs) {
            // The "1 per stack" pattern is authored against the SOURCE buff's
            // stacks (the buff whose effects are executing), so do not override
            // `stacks` to the matched target's stacks. Without this guard the
            // per-source-stack grant pattern (Aspect of Blossom and the other
            // Myriad Genesis Aspects) would scale by the target's stacks
            // instead, snowballing the very buff being topped up.
            const value = evaluateScaling(
              effect.amount,
              effectVariables,
              getTechniqueSlots(source.realm),
            );

            if (value < 0) {
              consumeBuff(
                matchedBuff.name,
                Math.abs(value),
                modifyEntity,
                modifyOther,
                false,
                combatState,
                undefined,
                newParentBuffs,
                path,
                matchedBuff.uniqueId,
                { broken: true },
              );
            } else {
              createBuff(
                matchedBuff,
                value,
                modifyEntity,
                modifyOther,
                animations,
                matchedBuff.enhancement ?? 0,
                combatState,
                false,
                [],
                undefined,
                undefined,
                path,
              );
            }
          }
          break;
        case 'setState': {
          const value = evaluateScaling(
            effect.value,
            effectVariables,
            getTechniqueSlots(source.realm),
            undefined,
            undefined,
            true,
          );
          let newStateValue: number | undefined;
          mutateCombatEntity(source, (e) => {
            const tb = findBuffInstance(e.buffs, buff);
            if (tb) {
              if (!tb.internalState) tb.internalState = {};
              if (effect.mode === 'add') {
                tb.internalState[effect.key] = (tb.internalState[effect.key] ?? 0) + value;
              } else {
                tb.internalState[effect.key] = value;
              }
              newStateValue = tb.internalState[effect.key];
            }
          });
          if (newStateValue !== undefined) {
            // Update variables so subsequent effects in this execution see the new state
            variables.set(effect.key, newStateValue);
            createLog({
              combatState,
              entity: source,
              path,
              message: tr(`Set state {key} to {value}`, { key: effect.key, value: newStateValue }),
            });
          }
          break;
        }
        case 'convertSelf': {
          const requested = Math.floor(
            evaluateScaling(effect.amount, variables, getTechniqueSlots(source.realm)),
          );
          variables.set('converted', requested);
          // Only convert when the source actually has stacks to consume; this
          // prevents effects like Transcendent Ascension from spawning target
          // buffs out of thin air when the source is missing.
          const sourceBuffInstance = source.buffs.find((b) => b.name === effect.source.name);
          const toConvert =
            sourceBuffInstance && sourceBuffInstance.stacks > 0
              ? Math.min(requested, sourceBuffInstance.stacks)
              : 0;
          // Fire a per-source-target trigger before consuming the source so
          // listeners on the source buff can still see it on the entity.
          // `celestialRotation` is the shared rotation event (e.g. Rotation
          // Of The Heavens reacts to ANY rotation); `convert.<source>.<target>`
          // is the specific one - only the buff being converted listens to
          // it, so its effect fires without also firing the opposite light's
          // effect. Matches the tooltips ("When this is converted into ...").
          if (sourceBuffInstance && sourceBuffInstance.stacks > 0) {
            triggerEffects(
              `convert.${effect.source.name}.${effect.target.name}`,
              source,
              target,
              combatState,
              newParentBuffs,
              undefined,
              undefined,
              path,
              buff,
            );
          }
          if (toConvert > 0) {
            consumeBuff(
              effect.source.name,
              toConvert,
              source,
              target,
              false,
              combatState,
              undefined,
              parentBuffs ?? [],
              path,
            );
            createBuff(
              effect.target,
              toConvert,
              source,
              target,
              animations,
              buff.enhancement ?? 0,
              combatState,
              false,
              parentBuffs ?? [],
              undefined,
              undefined,
              path,
            );
          }
          break;
        }
        case 'repair': {
          const repairAmount = evaluateDefensiveScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
            repair(repairAmount, source, effect.group, effect.rule, combatState, path);
          }
          if (effect.targeting === 'party' || effect.targeting === 'all') {
            for (const member of getPartyTargets(source, combatState)) {
              repair(repairAmount, member, effect.group, effect.rule, combatState, path);
            }
          }
          break;
        }
        case 'consumeInventoryItem': {
          const consumeAmount = Math.floor(
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
          );
          const stack = pickInventoryStackForName(
            combatState.inventoryItems ?? [],
            effect.itemName,
            combatState.pillTracking,
          );
          if (stack) {
            combatState.pillTracking = recordConsumption(
              combatState.pillTracking,
              stack,
              consumeAmount,
            );
          } else {
            combatState.pillTracking = recordConsumption(
              combatState.pillTracking,
              { name: effect.itemName, stacks: 0 },
              consumeAmount,
            );
          }
          // Update inventory context so subsequent condition checks in this execution see the change
          if (inventoryContext) {
            inventoryContext.pillTracking = combatState.pillTracking;
          }
          createLog({
            combatState,
            entity: source,
            path,
            message: tr(`Consumed {amount} {itemName}`, {
              amount: consumeAmount,
              itemName: trTag('itm', effect.itemName),
            }),
          });
          break;
        }
      }

      visualEffects.push(effect);
      triggerEffects(
        usageTriggerKey(effect.kind),
        source,
        target,
        combatState,
        newParentBuffs,
        undefined,
        undefined,
        path,
        buff,
        damageChain,
      );
      triggerEffects(
        buffUsageTriggerKey(effect.kind),
        source,
        target,
        combatState,
        newParentBuffs,
        undefined,
        undefined,
        path,
        buff,
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error(`[executeBuff] buff "${buff.name}" effect "${effect.kind}" threw:`, e);
      createLog({
        combatState,
        entity: source,
        path,
        message: `[ERROR] ${buff.name} / ${effect.kind}: ${msg}`,
      });
    }
  }
  const projection = buffVisualEffects(visualEffects);
  if (!projection.length) return;
  const attack = projection.some((effect) => effect.kind === 'damage');
  queueEmitterVfx(source, {
    technique: projectedBuffTechnique(buff, projection, source),
    modifiers,
    attack,
    emitter: buffVfxEmitter(buff, source),
  });
};

export const executeBuff: executeBuffFunc = (
  effects,
  buff,
  source,
  target,
  combatState,
  parentBuffs,
  triggerData,
  parentPath,
) => {
  beginDeferredEffectScope(combatState);
  try {
    executeBuffImpl(
      effects,
      buff,
      source,
      target,
      combatState,
      parentBuffs,
      triggerData,
      parentPath,
    );
  } finally {
    endDeferredEffectScope(combatState, executeBuff);
  }
};

registerExecuteBuffFunc(executeBuff);
