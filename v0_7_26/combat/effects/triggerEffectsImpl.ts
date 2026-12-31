import { CombatEntity, Technique, Buff, TechniqueElement } from '../../types';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { compareBuffPriority } from '../../util/compareBuffPriority';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { CurrentCombatState } from '../../types/combat';
import { createLog } from '../utils';
import { executeBuff } from './executeBuff';
import { executeTechniqueEffect } from './executeTechniqueEffect';
import type { DamageChain, triggerEffectsFunc } from './triggerEffects';
import { createPreTriggerSnapshot } from './preTriggerSnapshot';
import { tr, trTag } from '../../util/translation';
import { evaluateCondition } from '../../util/evaluateCondition';
import { getBuffIndexes } from '../../util/buffIndexes';
import { getOpposingGroup, getOpposingRoot } from '../../util/partyGroup';
import { findBuffInstance } from '../../util/findBuffInstance';

export const triggerEffectsImpl: triggerEffectsFunc = (
  trigger: string,
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  activeTechnique?: Technique,
  context?: Record<string, number>,
  parentPath?: string,
  triggeringBuff?: Buff,
  damageChain?: DamageChain,
): boolean => {
  // Early-out when nobody listens for this trigger. The precomputed listener
  // indexes (built once per entity, invalidated with the rest of the buff index)
  // let us skip the snapshot + three full buff-list filters below. With many
  // stacked buffs each effect fires several 'use.*'/'takeDamage*' triggers that
  // usually have no listener, so this avoids the bulk of the per-effect cost.
  const sourceIndexes = getBuffIndexes(source);
  const techniqueListens = !!activeTechnique?.triggeredEffects?.some((e) => e.trigger === trigger);

  // listenToOpponent buffs react to anything that happens on the opponent side,
  // independent of which entity dealt the action. The check walks the opposing root
  // and its party WITHOUT materialising the group: most calls reach here, find no
  // listener anywhere and return, and building the array for that was the bulk of
  // the per-trigger cost. The array itself is only needed past the early-out.
  const opposingRoot = getOpposingRoot(source, combatState);
  let groupListensToOpponent = false;
  if (opposingRoot !== undefined) {
    groupListensToOpponent =
      getBuffIndexes(opposingRoot).opponentTriggerListeners[trigger] !== undefined;
    if (!groupListensToOpponent && opposingRoot.party) {
      for (const member of opposingRoot.party) {
        if (getBuffIndexes(member).opponentTriggerListeners[trigger] !== undefined) {
          groupListensToOpponent = true;
          break;
        }
      }
    }
  } else {
    // Sides could not be resolved (minimal / preview state); fall back to `target`.
    groupListensToOpponent = getBuffIndexes(target).opponentTriggerListeners[trigger] !== undefined;
  }

  if (!sourceIndexes.triggerListeners[trigger] && !groupListensToOpponent && !techniqueListens) {
    return false;
  }

  // Built here rather than at the top of the function: on a heavy build 95% of
  // trigger calls return at the early-out above (a stacked buff fires several
  // `use.*` triggers per effect and almost none have a listener), and every one of
  // those was allocating a path string nothing went on to read.
  const path = `${parentPath ?? 'combat'}.trigger`;

  const resolvedOpponents = getOpposingGroup(source, combatState);
  const opponentGroup = resolvedOpponents.length > 0 ? resolvedOpponents : [target];

  // Create pre-trigger snapshot at the START, before any triggered effects run
  const originalSnapshot = createPreTriggerSnapshot(source);
  // Pass both: snapshot for 'original' namespace, context for direct variable access
  const triggerData = { original: originalSnapshot, context, triggeringBuff };

  // Check for blocking buffs first
  // The trigger index already covers blockTriggerEffects, so every buff that could
  // satisfy the predicate is in this list and the rest of the buff list cannot be.
  // Index order is entity.buffs order, so the priority sort below sees the same
  // sequence the full scan gave it.
  const blockingBuffs = (sourceIndexes.triggerListeners[trigger] ?? []).filter(
    (b) =>
      b.blockTriggerEffects?.some((block) => block.trigger === trigger) &&
      b.stacks > 0 &&
      !parentBuffs.includes(b.name + '-blocker'),
  );

  if (blockingBuffs.length > 0) {
    // Sort by priority
    blockingBuffs.sort(compareBuffPriority);

    for (const buff of blockingBuffs) {
      // Look up the current latest instance of this buff by name + uniqueId
      // to get updated internalState after any prior triggered effects in this same batch
      const actual = findBuffInstance(source.buffs, buff);
      if (!actual || actual.stacks <= 0) continue;

      const blockEffect = actual.blockTriggerEffects?.find((block) => block.trigger === trigger);
      if (!blockEffect) continue;

      if (blockEffect.condition) {
        const blockVars = getVariablesFromEntity(source).child({
          ...(actual.internalState ?? {}),
          stacks: actual.stacks,
        });
        if (!evaluateCondition(blockEffect.condition, blockVars, actual.stacks)) {
          continue;
        }
      }

      createLog({
        combatState,
        entity: source,
        path,
        message: tr(`{name} blocks trigger: {trigger}`, {
          name: trTag('itm', actual.name),
          trigger,
        }),
      });

      // Execute the blocking buff's effects (e.g., consume a stack)
      try {
        executeBuff(
          blockEffect.effects,
          actual,
          source,
          target,
          combatState,
          [...parentBuffs, buff.name + '-blocker'],
          triggerData,
          path,
        );
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.error(`[triggerEffectsImpl] blocking buff "${actual.name}" threw:`, e);
        createLog({
          combatState,
          entity: source,
          path,
          message: `[ERROR] blocking buff ${actual.name}: ${msg}`,
        });
      }

      // Return true to indicate the trigger was blocked
      return true;
    }
  }

  // Handle buff triggered effects on source. The matching-buffs list is
  // pre-computed in the entity's buff index (Record<string, Buff[]>), so
  // this is an O(1) lookup instead of the O(N x M) source.buffs.filter +
  // triggeredBuffEffects.find we used to run on every cascade level. We
  // shallow-copy before sort so we never mutate the cached index list.
  const matchingBuffs = sourceIndexes.triggerListeners[trigger];

  if (matchingBuffs && matchingBuffs.length !== 0) {
    const sortedMatching = [...matchingBuffs].sort(compareBuffPriority);

    // O(1) dedup for the source-side cascade: the recursion-path `parentBuffs`
    // grows along deep prophecy/thread chains, and the source-side guard was
    // running `parentBuffs.includes(buff.name)` (O(n)) per matching buff inside
    // an O(n) inner loop. Built once per top-level trigger call so each
    // matchingBuff check is a single Set.has. The subsequent technique-trigger
    // block mutates `parentBuffs` via push(), but it runs after this block so
    // the Set snapshot stays accurate for this call.
    const parentBuffNames = new Set<string>(parentBuffs);

    const doBuffs = (buffs: Buff[], buffSource: CombatEntity, buffTarget: CombatEntity) => {
      for (const buff of buffs) {
        // Look up the current latest instance of this buff by name + uniqueId
        // to get updated internalState after any prior triggered effects in this same batch
        const actual = findBuffInstance(buffSource.buffs, buff);

        // Self-trigger guard: a buff normally cannot react to a trigger that
        // originated from one of its own effects (e.g. Blood Corruption's own
        // tick dealing true damage). Buffs that opt-in via `triggerOnSelfTick`
        // on a matching triggered effect bypass the guard. The opt-in is
        // per-triggered-effect so the rest of the listener block stays safe
        // for listeners that would otherwise loop.
        const buffInParentChain = parentBuffNames.has(buff.name);
        const bypassesSelfGuard = buffInParentChain
          ? actual?.triggeredBuffEffects?.some(
              (e) => e.trigger === trigger && e.triggerOnSelfTick === true,
            ) === true
          : false;

        if (
          !actual ||
          actual.stacks === 0 ||
          !actual.triggeredBuffEffects ||
          (buffInParentChain && !bypassesSelfGuard)
        ) {
          continue;
        }

        for (const triggeredEffect of actual.triggeredBuffEffects.filter(
          (e) => e.trigger === trigger && e.listenToSelf !== false,
        )) {
          // parentBuffs only covers ancestors. Sibling branches of the same hit
          // can also reach this listener, so claim it before the bonus hit runs.
          // Non-damaging listeners still observe every hit.
          const isBonusHit =
            (trigger === 'use.damage' || trigger === 'critDamage') &&
            triggeredEffect.effects.some((effect) => effect.kind === 'damage');
          if (isBonusHit) {
            damageChain ??= {};
            const fired = (damageChain.fired ??= new Set());
            if (fired.has(triggeredEffect)) continue;
            fired.add(triggeredEffect);
          }

          // If the buff's condition has allowTriggers set, bypass the condition check
          // so triggered effects (e.g. temperedTrigger) can still run even when the
          // buff's normal condition (e.g. requires Metal Shards) is not met.
          const buffForTrigger = actual.condition?.allowTriggers
            ? { ...actual, condition: undefined }
            : actual;
          try {
            executeBuff(
              triggeredEffect.effects,
              buffForTrigger,
              buffSource,
              buffTarget,
              combatState,
              parentBuffs,
              isBonusHit ? { ...triggerData, damageChain } : triggerData,
              path,
            );
          } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            console.error(
              `[triggerEffectsImpl] buff "${buffForTrigger.name}" trigger "${trigger}" threw:`,
              e,
            );
            createLog({
              combatState,
              entity: buffSource,
              path,
              message: `[ERROR] ${buffForTrigger.name} trigger ${trigger}: ${msg}`,
            });
          }
        }
      }
    };

    doBuffs(sortedMatching, source, target);
  }

  // Handle buff triggered effects on the opposing side with listenToOpponent flag.
  // Each member of the opposing party group (the action's target plus its
  // siblings) listens for triggers that fire on `source`, so a figment can react
  // to a prophecy even when the player or an artefact landed the fulfilling hit.
  // The matching-buffs list per listener comes from the pre-computed index
  // (O(1) lookup) instead of re-filtering listener.buffs + nested find on
  // triggeredBuffEffects (O(N x M)) on every cascade level.
  opponentGroup.forEach((listener, listenerIndex) => {
    const opponentListeningBuffs = getBuffIndexes(listener).opponentTriggerListeners[trigger];

    if (!opponentListeningBuffs || opponentListeningBuffs.length === 0) return;

    const sortedOpponentListening = [...opponentListeningBuffs].sort(compareBuffPriority);

    // Build an O(1) dedupKey counter for this listener's top-level trigger
    // pass. The recursion-path counts (parentBuffs) are needed for the
    // reactToEveryTrigger depth cap; we count occurrences in O(n) once per
    // listener instead of re-filtering parentBuffs inside the inner loop,
    // and we track per-listener fires so two listener siblings with the
    // same-named buff still both fire once each.
    const parentDepthByKey = new Map<string, number>();
    for (const key of parentBuffs) {
      if (key.endsWith(`-opponent-${listenerIndex}`)) {
        parentDepthByKey.set(key, (parentDepthByKey.get(key) ?? 0) + 1);
      }
    }

    for (const buff of sortedOpponentListening) {
      // Dedup key is per listener so two siblings holding a same-named buff each fire.
      const dedupKey = `${buff.name}-opponent-${listenerIndex}`;

      // Look up the current latest instance of this buff by name + uniqueId
      // to get updated internalState after any prior triggered effects in this same batch
      const actual = findBuffInstance(listener.buffs, buff);

      // The dedup key normally stops an opponent-listening buff from reacting
      // more than once within a single trigger subtree (the loop guard for cases
      // like thorns-on-takeDamage that re-fire their own trigger). Buffs with
      // `reactToEveryTrigger` opt out of the single-fire guard: they react to
      // further fired triggers even while their own previous reaction is still
      // on the stack, but only up to a bounded depth so a reaction that re-fires
      // its own trigger cannot recurse forever. See Prophetic Drain: its heal
      // can cascade into a fresh prophecy fulfilling, which must still grant a
      // Life Siphon, up to the depth limit.
      const dedupDepth = parentDepthByKey.get(dedupKey) ?? 0;
      const blockedByDedup = actual?.reactToEveryTrigger ? dedupDepth >= 9 : dedupDepth > 0;
      if (!actual || actual.stacks === 0 || !actual.triggeredBuffEffects || blockedByDedup) {
        continue;
      }

      for (const triggeredEffect of actual.triggeredBuffEffects.filter(
        (e) => e.trigger === trigger && e.listenToOpponent,
      )) {
        // If the buff's condition has allowTriggers set, bypass the condition check
        const buffForTrigger = actual.condition?.allowTriggers
          ? { ...actual, condition: undefined }
          : actual;
        // Execute with the listener as source (the buff owner) and source as target (the opponent)
        try {
          executeBuff(
            triggeredEffect.effects,
            buffForTrigger,
            listener,
            source,
            combatState,
            [...parentBuffs, dedupKey],
            triggerData,
            path,
          );
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          console.error(
            `[triggerEffectsImpl] opponent buff "${buffForTrigger.name}" trigger "${trigger}" threw:`,
            e,
          );
          createLog({
            combatState,
            entity: listener,
            path,
            message: `[ERROR] ${buffForTrigger.name} (opponent) trigger ${trigger}: ${msg}`,
          });
        }
      }
    }
  });

  // Handle technique triggered effects
  if (activeTechnique?.triggeredEffects) {
    const matchingTechniqueEffects = activeTechnique.triggeredEffects.filter(
      (e) => e.trigger === trigger,
    );

    if (matchingTechniqueEffects.length > 0) {
      createLog({
        combatState,
        entity: source,
        path,
        message: tr(`Technique Trigger Activated: {trigger}`, { trigger }),
      });

      for (const triggeredEffect of matchingTechniqueEffects) {
        const triggerKey = 'technique-' + activeTechnique.name + '-' + triggeredEffect.trigger;
        if (parentBuffs.includes(triggerKey)) {
          continue;
        }
        parentBuffs.push(triggerKey);

        const variables = getVariablesFromEntity(source, target);
        const effectTypes: TechniqueElement[] = getTechniqueTypes(activeTechnique);

        for (const effect of triggeredEffect.effects) {
          try {
            executeTechniqueEffect(
              effect,
              activeTechnique.enhancement ?? 0,
              variables,
              source,
              target,
              source.animations,
              combatState,
              effectTypes,
              activeTechnique,
              parentBuffs,
              activeTechnique.name,
              activeTechnique.icon,
              getTechniqueBackgroundGradient(activeTechnique),
              path,
            );
          } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            console.error(
              `[triggerEffectsImpl] technique "${activeTechnique.name}" triggered effect "${effect.kind}" threw:`,
              e,
            );
            createLog({
              combatState,
              entity: source,
              path,
              message: `[ERROR] ${activeTechnique.name} triggered ${effect.kind}: ${msg}`,
            });
          }
        }
      }
    }
  }

  // Return false to indicate trigger was not blocked
  return false;
};
