import { markStatSnapshotBoundary } from '../../util/statSnapshotScope';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { Buff, TechniqueEffect, CombatEntity, TechniqueElement, Technique } from '../../types';
import { Scaling, statToName } from '../../types/stat';
import { CombatVariables } from '../../util/combatVariables';
import { calculateHits } from '../../util/calculateHits';
import { evaluateCondition } from '../../util/evaluateCondition';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import {
  evaluateDamageScaling,
  evaluateScaling,
  evaluateDefensiveScaling,
  evaluateInitialState,
  isMaxHealthBasedScaling,
  resolveScalingVariable,
} from '../../util/evaluateScaling';
import { flag } from '../../util/flag';
import { formatNumber } from '../../util/formatNumber';
import { roundDamageUp } from '../../util/roundDamageUp';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat } from '../../util/translation';
import { CurrentCombatState } from '../../types/combat';
import { getPartyTargets } from '../../util/partyGroup';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { createLog } from '../utils';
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
import { triggerEffects, type DamageChain } from './triggerEffects';

const matchesBuffGroup = (buff: Buff, group: string): boolean =>
  buff.name === group || buff.buffType === group || buff.flag === group;

export const executeTechniqueEffect = (
  effect: TechniqueEffect,
  enhancement: number,
  variables: CombatVariables,
  source: CombatEntity,
  target: CombatEntity,
  animations: string[],
  combatState: CurrentCombatState,
  types: TechniqueElement[],
  activeTechnique?: Technique,
  parentBuffs?: string[],
  effectName?: string,
  effectIcon?: string,
  effectBackground?: string,
  parentPath?: string,
  sacrifice?: { healthFraction: number },
  damageChain?: DamageChain,
): boolean => {
  const path = `${parentPath ?? 'combat'}.effect`;

  // Validate effect has required properties for kinds that access .source.name
  if ((effect.kind === 'convertSelf' || effect.kind === 'mergeSelf') && !effect.source?.name) {
    console.error('[executeTechniqueEffect] Invalid effect: source.name is undefined', effect);
    createLog({
      combatState,
      entity: source,
      path,
      message: `[ERROR] Invalid technique effect: ${effect.kind}`,
    });
    return false;
  }

  let effectVariables = variables;
  if (effect.buffStateSum) {
    const { group, stateKey, variable } = effect.buffStateSum;
    let total = 0;
    for (const buff of source.buffs) {
      if (buff.stacks > 0 && matchesBuffGroup(buff, group)) {
        total += (buff.internalState?.[stateKey] ?? 0) * buff.stacks;
      }
    }
    effectVariables = effectVariables.child({ [variable]: total });
  }

  if (effect.condition) {
    const allyVariables =
      'target' in effect.condition && effect.condition.target === 'ally'
        ? getPartyTargets(source, combatState).map((ally) => getVariablesFromEntity(ally))
        : undefined;
    if (!evaluateCondition(effect.condition, effectVariables, 0, undefined, allyVariables)) {
      return false;
    }
  }

  if (effect.statChanges) {
    const overrides: Record<string, number> = {};
    for (const stat in effect.statChanges) {
      const statChange = effect.statChanges[stat as keyof typeof effect.statChanges];
      if (statChange) {
        overrides[stat] =
          (effectVariables.get(stat) ?? 0) +
          evaluateScaling(statChange, effectVariables, getTechniqueSlots(source.realm));
      }
    }
    effectVariables = effectVariables.child(overrides);
  }

  const logScalingBreakdown = (
    scaling: Scaling,
    hits: number,
    defensiveScaling = false,
    roundsDamageUp = false,
  ) => {
    const hasComponents = !!(
      scaling.stat ||
      scaling.scaling ||
      scaling.eqn ||
      scaling.customScaling ||
      scaling.multiplier ||
      scaling.additiveEqn ||
      scaling.isItem ||
      hits > 1
    );
    if (!hasComponents) return;

    const parts: Translatable[] = [];
    let accumulatedPower: number;
    const formatResult = (value: number): string =>
      formatNumber(roundsDamageUp ? roundDamageUp(value) : Math.floor(value));

    if (scaling.stat) {
      const statVal = effectVariables.get(String(scaling.stat)) ?? 1;
      // For artefactpower we want to expose the per-realm multiplier instead of
      // showing the post-mult value, so the realm factor isn't a hidden step.
      if (scaling.stat === 'artefactpower') {
        const baseArtefactpower = effectVariables.get('base_artefactpower') ?? statVal;
        const realmMult = effectVariables.get('artefactrealmrealmmult');
        if (scaling.value === 1) {
          accumulatedPower = statVal;
          if (realmMult !== undefined) {
            parts.push(
              tr(`{stat} (<num>{base}</num> × <num>{mult}</num>)`, {
                stat: String(scaling.stat),
                base: formatNumber(Math.floor(baseArtefactpower)),
                mult: formatNumber(Math.round(realmMult * 100) / 100),
              }),
            );
          } else {
            parts.push(
              tr(`{stat}: <num>{val}</num>`, {
                stat: String(scaling.stat),
                val: formatNumber(Math.floor(statVal)),
              }),
            );
          }
        } else {
          accumulatedPower = scaling.value * statVal;
          const basePart: Translatable =
            realmMult !== undefined
              ? tr(
                  `<num>{base}</num> × {stat} (<num>{pre}</num> × <num>{mult}</num>) = <num>{res}</num>`,
                  {
                    base: formatNumber(scaling.value),
                    stat: String(scaling.stat),
                    pre: formatNumber(Math.floor(baseArtefactpower), { notation: 'standard' }),
                    mult: formatNumber(Math.round(realmMult * 100) / 100),
                    res: formatNumber(Math.floor(accumulatedPower)),
                  },
                )
              : tr(`<num>{base}</num> × {stat} (<num>{val}</num>) = <num>{res}</num>`, {
                  base: formatNumber(scaling.value),
                  stat: String(scaling.stat),
                  val: formatNumber(Math.floor(statVal)),
                  res: formatResult(accumulatedPower),
                });
          parts.push(basePart);
        }
      } else if (scaling.value === 1) {
        accumulatedPower = statVal;
        parts.push(
          tr(`{stat}: <num>{val}</num>`, {
            stat: String(scaling.stat),
            val: formatNumber(Math.floor(statVal)),
          }),
        );
      } else {
        accumulatedPower = scaling.value * statVal;
        parts.push(
          tr(`<num>{base}</num> × {stat} (<num>{val}</num>) = <num>{res}</num>`, {
            base: formatNumber(scaling.value),
            stat: String(scaling.stat),
            val: formatNumber(Math.floor(statVal)),
            res: formatResult(accumulatedPower),
          }),
        );
      }

      if (
        defensiveScaling &&
        (scaling.stat === 'power' || scaling.stat === 'artefactpower')
      ) {
        const vitalityMultiplier = effectVariables.get('vitalityMultiplier') || 1;
        if (vitalityMultiplier !== 1) {
          accumulatedPower *= vitalityMultiplier;
          parts.push(
            tr(`× vitality multiplier (<num>{multiplier}x</num>) = <num>{res}</num>`, {
              multiplier: formatNumber(vitalityMultiplier),
              res: formatResult(accumulatedPower),
            }),
          );
        }

        const defensivePowerMultiplier = effectVariables.get('defensivePowerMultiplier') || 1;
        if (defensivePowerMultiplier !== 1) {
          accumulatedPower *= defensivePowerMultiplier;
          parts.push(
            tr(`× defensive power multiplier (<num>{multiplier}x</num>) = <num>{res}</num>`, {
              multiplier: formatNumber(defensivePowerMultiplier),
              res: formatNumber(Math.floor(accumulatedPower)),
            }),
          );
        }
      }
    } else {
      accumulatedPower = scaling.value;
      parts.push(tr(`Base: <num>{base}</num>`, { base: formatNumber(scaling.value) }));
    }

    if (scaling.scaling) {
      const scalingKey = String(scaling.scaling);
      let scalingVal =
        effectVariables.get(scalingKey) ?? effectVariables.get(flag(scalingKey)) ?? 0;
      if (scaling.scalingMax) {
        const sMax = evaluateScaling(
          scaling.scalingMax,
          effectVariables,
          getTechniqueSlots(source.realm),
        );
        if (sMax < 0) {
          scalingVal = Math.max(scalingVal, sMax);
        } else {
          scalingVal = Math.min(scalingVal, sMax);
        }
      }
      accumulatedPower *= scalingVal;
      parts.push(
        tr(`× {key} (<num>{val}</num> stacks) = <num>{res}</num>`, {
          key: scalingKey,
          val: formatNumber(Math.floor(scalingVal)),
          res: formatResult(accumulatedPower),
        }),
      );
    }

    if (scaling.eqn) {
      const eqnVal = evalExpNoFloor(scaling.eqn, effectVariables);
      accumulatedPower *= eqnVal;
      parts.push(
        tr(`× ({eqn}) = <num>{res}</num>`, {
          eqn: scaling.eqn,
          res: formatResult(accumulatedPower),
        }),
      );
    }

    if (scaling.isItem) {
      const itemMult = 1 + (effectVariables.get('itemEffectiveness') ?? 0) * 0.01;
      accumulatedPower *= itemMult;
      parts.push(
        tr(`× item effectiveness (<num>{val}</num>) = <num>{res}</num>`, {
          val: formatNumber(Math.floor(effectVariables.get('itemEffectiveness') ?? 0)),
          res: formatResult(accumulatedPower),
        }),
      );
    }

    if (scaling.customScaling) {
      const csKey = String(scaling.customScaling.scaling);
      const csVal = resolveScalingVariable(csKey, effectVariables) ?? 0;
      accumulatedPower *= 1 + scaling.customScaling.multiplier * csVal;
      const csPct = Math.floor(scaling.customScaling.multiplier * 100);
      parts.push(
        tr(`× +<num>{pct}%</num> per {key} (<num>{val}</num>) = <num>{res}</num>`, {
          pct: String(csPct),
          key: csKey,
          val: formatNumber(Math.floor(csVal)),
          res: formatResult(accumulatedPower),
        }),
      );
    }

    if (scaling.multiplier) {
      const multiplier = calculateHits(
        scaling.multiplier,
        effectVariables,
        getTechniqueSlots(source.realm),
      );
      accumulatedPower *= multiplier;
      parts.push(
        tr(`x <num>{multiplier}</num> = <num>{total}</num>`, {
          multiplier: formatNumber(multiplier),
          total: formatResult(accumulatedPower),
        }),
      );
    }

    if (hits > 1) {
      parts.push(
        tr(`<num>{count}</num> hits of <num>{total}</num> each`, {
          count: String(hits),
          total: formatResult(accumulatedPower),
        }),
      );
    }

    createLog({ combatState, entity: source, path, message: trConcat(parts, ' ') });
  };

  try {
    const instantEffect =
      (effect.kind === 'buffSelf' || effect.kind === 'consumeSelf') && effect.instant;
    if (!instantEffect && effect.kind === 'trigger') {
      const slots = getTechniqueSlots(source.realm);
      const count = Math.floor(evaluateScaling(effect.amount, effectVariables, slots));
      const triggerContext = effect.context
        ? Object.fromEntries(
            Object.entries(effect.context).map(([key, scaling]) => [
              key,
              evaluateScaling(scaling, effectVariables, slots),
            ]),
          )
        : undefined;
      for (let i = 0; i < count; i++) {
        triggerEffects(
          effect.triggerKey,
          source,
          target,
          combatState,
          [],
          activeTechnique,
          triggerContext,
          path,
        );
      }
    } else if (!instantEffect && effect.triggerKey) {
      const blocked = triggerEffects(
        effect.triggerKey,
        source,
        target,
        combatState,
        [],
        activeTechnique,
        undefined,
        path,
      );
      if (blocked) {
        // Trigger was blocked by a buff (e.g., Frozen Stars blocking celestialRotation)
        return false;
      }
    }

    switch (effect.kind) {
      case 'damage': {
        const damhits = effect.hits
          ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
          : 1;

        logScalingBreakdown(effect.amount, damhits, false, true);
        for (let hit = 0; hit < damhits; hit++) {
          if (hit > 0) markStatSnapshotBoundary();
          dealDamage(
            evaluateDamageScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
            effectVariables,
            source,
            target,
            animations,
            effectName,
            effectIcon,
            effectBackground,
            combatState,
            effect.damageType,
            types,
            parentBuffs ?? [],
            activeTechnique,
            path,
            effect.amount.stat === 'power' || effect.amount.stat === 'artefactpower',
            undefined,
            undefined,
            true,
            // Each hit rolls its own crit. Only the final hit is followed by
            // the effect's single use.damage dispatch in executeTechnique.
            hit === damhits - 1 ? damageChain : undefined,
          );
        }
        break;
      }
      case 'damageSelf':
        logScalingBreakdown(effect.amount, 1, false, true);
        damageSelf(
          evaluateDamageScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
          effectVariables,
          source,
          target,
          effect.damageType,
          combatState,
          effectName,
          effectIcon,
          effectBackground,
          parentBuffs ?? [],
          activeTechnique,
          // No tracking for technique self-damage (not from a debuff)
          undefined,
          path,
        );
        break;
      case 'heal': {
        const healhits = effect.hits
          ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
          : 1;
        logScalingBreakdown(effect.amount, healhits, true);
        for (let hit = 0; hit < healhits; hit++) {
          if (hit > 0) markStatSnapshotBoundary();
          const healAmount = evaluateDefensiveScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          const healScalesOffPower =
            effect.amount.stat === 'power' || effect.amount.stat === 'artefactpower';
          const affectedByHealingBoost = !isMaxHealthBasedScaling(effect.amount);
          if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
            heal(
              healAmount,
              source,
              target,
              effectVariables,
              effectName,
              effectIcon,
              effectBackground,
              combatState,
              parentBuffs ?? [],
              activeTechnique,
              path,
              healScalesOffPower,
              affectedByHealingBoost,
            );
          }
          if (effect.targeting === 'party' || effect.targeting === 'all') {
            for (const member of getPartyTargets(source, combatState)) {
              heal(
                healAmount,
                member,
                target,
                effectVariables,
                effectName,
                effectIcon,
                effectBackground,
                combatState,
                parentBuffs ?? [],
                activeTechnique,
                path,
                healScalesOffPower,
                affectedByHealingBoost,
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
        logScalingBreakdown(effect.amount, tempHits, true);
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
              effectName,
              effectIcon,
              effectBackground,
              combatState,
              parentBuffs ?? [],
              activeTechnique,
              path,
              tempScalesOffPower,
            );
          }
          if (effect.targeting === 'party' || effect.targeting === 'all') {
            for (const member of getPartyTargets(source, combatState)) {
              giveTemporaryHealth(
                tempAmount,
                member,
                target,
                effectVariables,
                effectName,
                effectIcon,
                effectBackground,
                combatState,
                parentBuffs ?? [],
                activeTechnique,
                path,
                tempScalesOffPower,
              );
            }
          }
        }
        break;
      }
      case 'buffSelf': {
        const buffhits = effect.hits
          ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
          : 1;

        for (let hit = 0; hit < buffhits; hit++) {
          if (hit > 0) markStatSnapshotBoundary();
          const buffSelfAmount = Math.floor(
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
          );
          let buffSelfInitialState = evaluateInitialState(
            effect.initialState,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          if (effect.consumeGroup) {
            const { group, stateKeys, countKey } = effect.consumeGroup;
            const consumed = source.buffs.filter((buff) => matchesBuffGroup(buff, group));
            if (consumed.length === 0 || buffSelfAmount <= 0) continue;
            buffSelfInitialState = { ...buffSelfInitialState };
            if (effect.consumeGroup.bonusPerDistinctIngredient) {
              const ingredients = new Set(consumed.map((buff) => buff.name));
              buffSelfInitialState[countKey] =
                (buffSelfInitialState[countKey] ?? 0) +
                ingredients.size * effect.consumeGroup.bonusPerDistinctIngredient;
            }
            for (const buff of consumed) {
              for (const key of stateKeys) {
                buffSelfInitialState[key] =
                  (buffSelfInitialState[key] ?? 0) + (buff.internalState?.[key] ?? 0) * buff.stacks;
              }
              buffSelfInitialState[countKey] = (buffSelfInitialState[countKey] ?? 0) + buff.stacks;
            }
            for (const buff of consumed) {
              consumeBuff(
                buff.name,
                buff.stacks,
                source,
                target,
                false,
                combatState,
                undefined,
                parentBuffs ?? [],
                path,
                buff.uniqueId,
              );
            }
          }
          // Each `instances` iteration creates a separate buff (used for
          // allowMultipleInstances buffs); defaults to a single instance.
          const buffSelfInstances = effect.instances
            ? Math.floor(
                evaluateScaling(effect.instances, effectVariables, getTechniqueSlots(source.realm)),
              )
            : 1;
          if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
            for (let i = 0; i < buffSelfInstances; i++) {
              createBuff(
                effect.buff,
                buffSelfAmount,
                source,
                target,
                animations,
                enhancement,
                combatState,
                false,
                parentBuffs ?? [],
                undefined,
                undefined,
                path,
                buffSelfInitialState,
                'add',
                { instant: effect.instant },
              );
            }
          }
          if (effect.targeting === 'party' || effect.targeting === 'all') {
            for (const member of getPartyTargets(source, combatState)) {
              for (let i = 0; i < buffSelfInstances; i++) {
                createBuff(
                  effect.buff,
                  buffSelfAmount,
                  member,
                  target,
                  animations,
                  enhancement,
                  combatState,
                  false,
                  parentBuffs ?? [],
                  undefined,
                  undefined,
                  path,
                  buffSelfInitialState,
                  'add',
                  { instant: effect.instant },
                );
              }
            }
          }
        }
        break;
      }
      case 'consumeSelf': {
        const consumeSelfAmount = Math.floor(
          evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
        );
        if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
          consumeBuff(
            effect.buff.name,
            consumeSelfAmount,
            source,
            target,
            false,
            combatState,
            undefined,
            parentBuffs ?? [],
            path,
            undefined,
            { instant: effect.instant },
          );
        }
        if (effect.targeting === 'party' || effect.targeting === 'all') {
          for (const member of getPartyTargets(source, combatState)) {
            consumeBuff(
              effect.buff.name,
              consumeSelfAmount,
              member,
              target,
              false,
              combatState,
              undefined,
              parentBuffs ?? [],
              path,
              undefined,
              { instant: effect.instant },
            );
          }
        }
        break;
      }
      case 'buffTarget': {
        const bufftar = effect.hits
          ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
          : 1;

        for (let hit = 0; hit < bufftar; hit++) {
          if (hit > 0) markStatSnapshotBoundary();
          const buffTargetAmount = Math.floor(
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
          );
          const buffTargetInitialState = evaluateInitialState(
            effect.initialState,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          // Apply buff to target
          createBuff(
            effect.buff,
            buffTargetAmount,
            target,
            source,
            [],
            enhancement,
            combatState,
            false,
            parentBuffs ?? [],
            source, // Pass source as applicationEntity since this is a debuff applied to target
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
                enhancement,
                combatState,
                false,
                parentBuffs ?? [],
                source,
                undefined,
                path,
                buffTargetInitialState,
              );
            }
          }
          animations.push('debuff');
        }
        break;
      }
      case 'consumeTarget':
        consumeBuff(
          effect.buff.name,
          Math.floor(
            evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
          ),
          target,
          source,
          false,
          combatState,
          undefined,
          parentBuffs ?? [],
          path,
        );
        if (target.party) {
          for (const partyMember of target.party) {
            const partyMemberVariables = effectVariables.derive({
              childScopes: new Map([['target', getVariablesFromEntity(partyMember)]]),
            });
            consumeBuff(
              effect.buff.name,
              Math.floor(
                evaluateScaling(
                  effect.amount,
                  partyMemberVariables,
                  getTechniqueSlots(source.realm),
                ),
              ),
              partyMember,
              source,
              false,
              combatState,
              undefined,
              parentBuffs ?? [],
              path,
            );
          }
        }
        break;
      case 'barrier': {
        const barrierhits = effect.hits
          ? calculateHits(effect.hits, effectVariables, getTechniqueSlots(source.realm))
          : 1;
        logScalingBreakdown(effect.amount, barrierhits, true);
        for (let hit = 0; hit < barrierhits; hit++) {
          if (hit > 0) markStatSnapshotBoundary();
          const barrierAmount = evaluateDefensiveScaling(
            effect.amount,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
          const barrierScalesOffPower =
            effect.amount.stat === 'power' || effect.amount.stat === 'artefactpower';
          if (!effect.targeting || effect.targeting === 'self' || effect.targeting === 'all') {
            barrier(
              barrierAmount,
              source,
              target,
              effectVariables,
              effectName,
              effectIcon,
              effectBackground,
              combatState,
              parentBuffs ?? [],
              activeTechnique,
              path,
              barrierScalesOffPower,
            );
          }
          if (effect.targeting === 'party' || effect.targeting === 'all') {
            for (const member of getPartyTargets(source, combatState)) {
              barrier(
                barrierAmount,
                member,
                target,
                effectVariables,
                effectName,
                effectIcon,
                effectBackground,
                combatState,
                parentBuffs ?? [],
                activeTechnique,
                path,
                barrierScalesOffPower,
              );
            }
          }
        }
        break;
      }
      case 'convertSelf':
        const toConvert = Math.floor(
          evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
        );
        variables.set('converted', toConvert);
        // Only convert when the source actually has stacks to consume; this
        // prevents effects like Transcendent Ascension from spawning target
        // buffs out of thin air when the source is missing.
        const sourceBuffInstance = source.buffs.find((b) => b.name === effect.source.name);
        // Fire a per-source-target trigger before consuming the source so
        // listeners on the source buff can still see it on the entity. Mirrors
        // the convertSelf case in executeBuff.ts - without it, the Sunlight
        // buff's `convert.Sunlight.Moonlight` heal (and the Moonlight buff's
        // `convert.Moonlight.Sunlight` barrier) never fire when a technique's
        // effects array uses convertSelf directly.
        if (sourceBuffInstance && sourceBuffInstance.stacks > 0) {
          triggerEffects(
            `convert.${effect.source.name}.${effect.target.name}`,
            source,
            target,
            combatState,
            parentBuffs ?? [],
            undefined,
            undefined,
            path,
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
            enhancement,
            combatState,
            false,
            parentBuffs ?? [],
            undefined,
            undefined,
            path,
          );
        }
        break;
      case 'mergeSelf':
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

        let sourceMax = -1;
        if (effect.sourceStacks.max) {
          sourceMax = evaluateScaling(
            effect.sourceStacks.max,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
        }

        let targetMax = -1;
        if (effect.targetStacks.max) {
          targetMax = evaluateScaling(
            effect.targetStacks.max,
            effectVariables,
            getTechniqueSlots(source.realm),
          );
        }

        let sourceMerged = 0;
        let targetMerged = 0;

        const sourceBuffStacks = effectVariables.get(effect.source.name) ?? 0;
        let stacks = sourceBuffStacks;
        // `sourceMergeStacks > 0` guards against an infinite loop: a scaling
        // that evaluates to 0 (or negative) would never decrement `stacks`,
        // so the loop would spin forever and hang the game.
        while (sourceMergeStacks > 0 && stacks >= sourceMergeStacks) {
          consumeBuff(
            effect.source.name,
            sourceMergeStacks,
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
            targetMergeStacks,
            source,
            target,
            animations,
            enhancement,
            combatState,
            false,
            parentBuffs ?? [],
            undefined,
            undefined,
            path,
          );
          stacks -= sourceMergeStacks;

          sourceMerged += sourceMergeStacks;
          targetMerged += targetMergeStacks;

          if (sourceMax > 0 && sourceMerged >= sourceMax) {
            break;
          }
          if (targetMax > 0 && targetMerged >= targetMax) {
            break;
          }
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
        const modifySource = effect.onTarget ? target : source;
        const modifyTarget = effect.onTarget ? source : target;

        const allMatchingBuffsTech = modifySource.buffs.filter(
          (e) => e.buffType === effect.group || e.name === effect.group || e.flag === effect.group,
        );
        let matchingBuffs = allMatchingBuffsTech;
        if (effect.mode === 'highest' && allMatchingBuffsTech.length > 0) {
          matchingBuffs = [allMatchingBuffsTech.reduce((a, b) => (a.stacks >= b.stacks ? a : b))];
        } else if (effect.mode === 'lowest' && allMatchingBuffsTech.length > 0) {
          matchingBuffs = [allMatchingBuffsTech.reduce((a, b) => (a.stacks <= b.stacks ? a : b))];
        } else if (effect.mode === 'lowestHealth' && allMatchingBuffsTech.length > 0) {
          matchingBuffs = [
            allMatchingBuffsTech.reduce((a, b) =>
              (a.guardianHp ?? a.stacks) <= (b.guardianHp ?? b.stacks) ? a : b,
            ),
          ];
        } else if (effect.mode === 'random' && allMatchingBuffsTech.length > 0) {
          const randomIndex = Math.floor(Math.random() * allMatchingBuffsTech.length);
          matchingBuffs = [allMatchingBuffsTech[randomIndex]];
        }
        for (const buff of matchingBuffs) {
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
            if (sacrifice && effect.mode === 'lowestHealth') {
              sacrifice.healthFraction =
                buff.guardianMaxHp && buff.guardianMaxHp > 0
                  ? Math.min(1, Math.max(0, (buff.guardianHp ?? 0) / buff.guardianMaxHp))
                  : 0;
            }
            consumeBuff(
              buff.name,
              Math.abs(value),
              modifySource,
              modifyTarget,
              false,
              combatState,
              undefined,
              parentBuffs ?? [],
              path,
              buff.uniqueId,
              { broken: true },
            );
          } else {
            createBuff(
              buff,
              value,
              modifySource,
              modifyTarget,
              animations,
              buff.enhancement ?? 0,
              combatState,
              false,
              parentBuffs ?? [],
              undefined,
              buff.uniqueId,
              path,
            );
          }
        }
        break;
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
      case 'convertDefense': {
        const destination = effect.source === 'barrier' ? 'temphp' : 'barrier';
        const fraction = evaluateScaling(
          effect.fraction,
          effectVariables,
          getTechniqueSlots(source.realm),
        );
        const cap = evaluateDefensiveScaling(
          effect.max,
          effectVariables,
          getTechniqueSlots(source.realm),
        );
        const amount = Math.max(
          0,
          Math.floor(
            Math.min(source.stats[effect.source], source.stats[effect.source] * fraction, cap),
          ),
        );
        mutateCombatEntity(source, (entity) => {
          entity.stats[effect.source] -= amount;
          entity.stats[destination] += amount;
        });
        createLog({
          combatState,
          entity: source,
          path,
          message: tr('Convert {amount} {source} into {target}', {
            amount,
            source: statToName[effect.source],
            target: statToName[destination],
          }),
        });
        break;
      }
      case 'permanentStatChange': {
        const changeAmount = Math.floor(
          evaluateScaling(effect.amount, effectVariables, getTechniqueSlots(source.realm)),
        );
        if (source === combatState.playerState) {
          combatState.permanentStatChanges = combatState.permanentStatChanges ?? {};
          combatState.permanentStatChanges[effect.stat] =
            (combatState.permanentStatChanges[effect.stat] ?? 0) + changeAmount;
          const sign = changeAmount >= 0 ? '+' : '';
          const statName = statToName[effect.stat];
          createLog({
            combatState,
            entity: source,
            path,
            message: tr(`Permanent stat change: {stat} {sign}{amount}`, {
              stat: statName,
              sign,
              amount: changeAmount,
            }),
          });
        }
        break;
      }
    }
    return true;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`[executeTechniqueEffect] effect "${effect.kind}" threw:`, e);
    createLog({
      combatState,
      entity: source,
      path,
      message: `[ERROR] ${effectName ?? 'technique'} / ${effect.kind}: ${msg}`,
    });
    return false;
  }
};
