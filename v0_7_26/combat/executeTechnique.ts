import type { TechniqueEffect } from '../types/technique';
import { activeVfxModifiers, artefactVisualTechnique, queueEmitterVfx } from './presentationVfx';
import { Buff, BuffEffect } from '../types/buff';
import { elementToName, TechniqueElement, techniqueElements } from '../types/element';
import { CombatEntity, CombatArtefact } from '../types/entity';
import { ArtefactTechnique } from '../types/item';
import { baseTempHpDecayRate } from '../types/stat';
import { Technique, techniquePriorities } from '../types/technique';
import {
  PowerBuckets,
  calculatePower,
  applyEnhancementToArtefactPower,
} from '../util/calculatePower';
import { evaluateCondition } from '../util/evaluateCondition';
import { findBuffInstance } from '../util/findBuffInstance';
import { getTypeValueFromVariables } from '../util/getTypeValueFromVariables';
import { artefactPowerMult } from '../util/getExpectedPlayerPower';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import {
  beginStatSnapshotScope,
  endStatSnapshotScope,
  markStatSnapshotBoundary,
} from '../util/statSnapshotScope';
import { addPartyHpVariables, getPartyTargets } from '../util/partyGroup';
import { createOriginalSnapshot } from '../util/originalSnapshotVars';
import { getTechniquePriority } from '../util/getTechniquePriority';
import {
  usageTriggerKey,
  techniqueStartTrigger,
  techniqueCompleteTrigger,
} from '../util/triggerKeys';
import { getTechniqueBackgroundGradient } from '../util/getTechniqueBackgroundGradient';
import { getTechniqueTypes, isOriginTechnique } from '../util/techniqueTypes';
import { EntityRoundState, CurrentCombatState } from '../types/combat';
import { getNextMessageId, messageDuration, createLog } from './utils';
import { triggerEffects } from './effects/triggerEffects';
import { consumeBuff } from './effects/consumeBuff';
import { executeBuff } from './effects/executeBuff';
import { executeTechniqueEffect } from './effects/executeTechniqueEffect';
import { damageSelf } from './effects/damageSelf';
import type { Translatable } from '../types/translatable';
import { tr, trTag } from '../util/translation';
import { stanceConditionToName } from '../util/stanceConditionToName';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { formatNumber } from '../util/formatNumber';
import { getBuffIndexes } from '../util/buffIndexes';
import {
  getConsumedCountByName,
  pickInventoryStackForName,
  recordConsumption,
} from './pillTracking';
import { itemMap } from '../data/items/items';
import { getToxicityMultiplier } from '../util/getResistance';
import { getTechniqueDropletCost } from '../util/getTechniqueDropletCost';
import { waitTechnique } from '../data/techniques/none/waitTechnique';
import { barrierDebtBuff } from './barrierDebt';
import { createBuff } from './effects/createBuff';

const maxReplacedDropletsPerTechnique = 3;

const runTechnique = (
  technique: Technique,
  source: CombatEntity,
  target: CombatEntity,
  roundState: EntityRoundState,
  combatState: CurrentCombatState,
  parentPath: string,
) => {
  const path = `${parentPath}.technique.${technique.name}`;
  if (source.stats.hp <= 0) {
    createLog({ combatState, path, entity: source, message: tr(`Entity is dead, cannot act`) });
    return;
  }

  // No boundary here: the stat snapshot from the previous phase/technique is still
  // current at the start of runTechnique (nothing mutates between the prior boundary
  // and this point), so recapturing was pure redundant work. Verified byte-identical
  // across builds (Lag, Nyano, etc.) with the combatSignature harness. The
  // pre-technique-buff phase reuses that snapshot; the next boundary is after those
  // buffs run.

  // Determine source entity name for logging
  const getSourceName = (): Translatable => {
    if (source === combatState.playerState) return tr('Player');
    if (source === combatState.enemyState) return tr('Enemy');
    if (source.isPartyMember && source.name) return tr(source.name);
    return tr('Party Member');
  };

  // Use technique.name (the map key) for structured meta; displayName is for display only
  const techniqueName = technique.name;

  // Do barrier degen. variables is read-only here so we use the no-spread path
  // of addPartyHpVariables: it returns the cached ref unchanged when there is
  // no party, avoiding an otherwise wasted allocation.
  let variables = addPartyHpVariables(getVariablesFromEntity(source, target), source, combatState);
  const original = source.stats.barrier;
  const maxBarrier = variables.get('maxbarrier') ?? 0;
  if (original > 0 && original > maxBarrier) {
    const excess = original - maxBarrier;
    const degenReduction = (source.stats.barrierDegenReduction ?? 0) / 100;
    const degenAmount = Math.min(original, Math.ceil(excess * Math.max(0, 0.3 - degenReduction)));
    mutateCombatEntity(source, (e) => {
      e.stats.barrier = e.stats.barrier - degenAmount;
    });

    if (degenAmount > 0) {
      createLog({
        combatState,
        path,
        entity: source,
        message: tr(`{source} barrier degenerates by {amount} ({original} -> {current})`, {
          source: getSourceName(),
          amount: `<num>${formatNumber(degenAmount)}</num>`,
          original: `<num>${formatNumber(original)}</num>`,
          current: `<num>${formatNumber(source.stats.barrier)}</num>`,
        }),
      });
    }
  }

  if (source.stats.temphp > 0) {
    const before = source.stats.temphp;
    const decayReduction = variables.get('temphpDecayReduction') ?? 0;
    const decayMultiplier = 1 - Math.min(100, Math.max(0, decayReduction)) / 100;
    const degenAmount = Math.ceil(before * baseTempHpDecayRate * decayMultiplier);
    mutateCombatEntity(source, (e) => {
      e.stats.temphp -= degenAmount;
    });
    if (degenAmount > 0) {
      createLog({
        combatState,
        path,
        entity: source,
        message: tr(`Temporary health decays by {amount} ({before} -> {current})`, {
          amount: `<num>${formatNumber(degenAmount)}</num>`,
          before: `<num>${formatNumber(before)}</num>`,
          current: `<num>${formatNumber(source.stats.temphp)}</num>`,
        }),
      });
    }
  }

  // Log technique execution
  createLog({
    combatState,
    path,
    entity: source,
    message: tr(`{source} used {technique}`, {
      source: getSourceName(),
      technique: trTag('itm', technique.displayName ?? technique.name),
    }),
    meta: { techniqueName },
  });

  createLog({ combatState, entity: source, path, message: tr(`Executing pre-technique buffs`) });

  const buffHasDisruptionDamage = (buff: Buff) =>
    (buff.beforeTechniqueEffects ?? []).some(
      (e) => e.kind === 'damage' && e.damageType === 'disruption',
    );

  const disruptionDamageCache = new Map<string, boolean>();
  const getEffectivePriority = (buff: Buff) => {
    let hasDisruption = disruptionDamageCache.get(buff.name);
    if (hasDisruption === undefined) {
      hasDisruption = buffHasDisruptionDamage(buff);
      disruptionDamageCache.set(buff.name, hasDisruption);
    }
    // Disruption damage should resolve first, so it gets a large priority
    // bonus (higher priority runs first).
    return (buff.priority ?? 0) + (hasDisruption ? 100 : 0);
  };

  const doBuffs = (
    buffs: Buff[],
    getEffects: (b: Buff) => BuffEffect[],
    refresh?: () => Buff[] | null,
  ) => {
    // Track which buffs we have already processed by their identity key. A
    // newly created after-technique buff (e.g. Iron Blossom, added by Eclipse
    // Petal Mantle S) must run in the SAME phase that created it; without this
    // loop it is silently dropped and the player loses the barrier/effect it
    // would have produced on the round it was first applied.
    const seen = new Set<string>();
    const keyOf = (b: Buff): string => b.uniqueId ?? b.name;
    for (const buff of buffs) {
      seen.add(keyOf(buff));
    }

    let queue = buffs;
    while (queue.length > 0) {
      for (const buff of queue) {
        // Look up by uniqueId so buffs with allowMultipleInstances (e.g. Dancing
        // Kukri) each use their own internalState. Buffs without a uniqueId (e.g.
        // the horde "Ally N" buffs) match by name instead. The match must be
        // guarded on buff.uniqueId: a plain `e.uniqueId === buff.uniqueId` would,
        // when buff.uniqueId is undefined, match the FIRST uniqueId-less buff in
        // the array rather than this one, running the wrong buff's (empty)
        // effects and silently dropping the intended ones.
        let actual = findBuffInstance(source.buffs, buff);
        if (!actual || actual.stacks === 0) {
          continue;
        }

        executeBuff(getEffects(actual), actual, source, target, combatState, [], undefined, path);
      }

      if (!refresh) break;
      const refreshed = refresh();
      if (!refreshed) break;
      // Only refresh single-instance buffs mid-phase (e.g. Iron Blossom, spawned
      // by Eclipse Petal Mantle S, must run its barrier this phase). allowMultipleInstances
      // buffs are snapshotted at phase start instead: a buff whose effect spawns a
      // fresh instance of itself each pass (Corroding, via the Corroding Shroud +
      // Frostbite absorb loop) would otherwise re-run every new instance and never
      // terminate. Those spawned instances simply tick on the next technique.
      queue = refreshed.filter((b) => !seen.has(keyOf(b)) && !b.allowMultipleInstances);
      for (const b of queue) {
        seen.add(keyOf(b));
      }
      if (queue.length > 0) {
        queue.sort((a, b) => getEffectivePriority(b) - getEffectivePriority(a));
      }
    }
  };

  triggerEffects(
    techniqueStartTrigger,
    source,
    target,
    combatState,
    [],
    undefined,
    undefined,
    path,
  );
  const preBuffs = [...getBuffIndexes(source).beforeTechnique];
  preBuffs.sort((a, b) => getEffectivePriority(b) - getEffectivePriority(a));
  doBuffs(
    preBuffs,
    (b) => b.beforeTechniqueEffects ?? [],
    () => {
      const refreshed = [...getBuffIndexes(source).beforeTechnique];
      refreshed.sort((a, b) => getEffectivePriority(b) - getEffectivePriority(a));
      return refreshed;
    },
  );

  if (source.stats.hp <= 0) {
    createLog({
      combatState,
      path,
      entity: source,
      message: tr(`Entity died to before technique buffs, cannot act`),
    });
    return;
  }

  // Boundary: pre-technique buffs may have changed stats, so recapture the stat
  // snapshot for the technique phase.
  markStatSnapshotBoundary();

  // The round runner removes the current technique before executing it. These
  // lengths therefore identify its actual position in the stance, regardless
  // of whether it has an opener or finisher restriction tag.
  const techniqueWithPosition: Technique = {
    ...technique,
    isFirstInStance: roundState.used.length === 0,
    isLastInStance: roundState.techniques.every((queued) => queued.name === waitTechnique.name),
  };

  try {
    if (technique.stanceRestriction) {
      if (technique.stanceRestriction === 'finisher') {
        if (roundState.techniques.some((queued) => queued.name !== waitTechnique.name)) {
          source.messages.push({
            id: getNextMessageId(),
            text: tr('Invalid stance position'),
            bindPoint: 'technique',
            color: '#cf7713',
            lifetime: messageDuration,
          });
          source.animations.push('failedTechnique');
          // Log failed technique
          createLog({
            combatState,
            entity: source,
            path,
            message: tr(`Failed:Invalid stance position for finisher`),
            meta: { failed: true, failedResource: 'stance:finisher' },
          });
          return;
        }
      } else if (technique.stanceRestriction === 'opener') {
        if (roundState.used.length > 0) {
          source.messages.push({
            id: getNextMessageId(),
            text: tr('Invalid stance position'),
            bindPoint: 'technique',
            color: '#cf7713',
            lifetime: messageDuration,
          });
          source.animations.push('failedTechnique');
          // Log failed technique
          createLog({
            combatState,
            entity: source,
            path,
            message: tr(`Failed:Invalid stance position for opener`),
            meta: { failed: true, failedResource: 'stance:opener' },
          });
          return;
        }
      }
    }

    // Get variables for checking costs. Read-only path.
    variables = addPartyHpVariables(getVariablesFromEntity(source, target), source, combatState);

    const techniqueSchools = getTechniqueTypes(technique);
    if (
      technique.type &&
      techniqueSchools.length > 0 &&
      techniqueSchools.every((t) => variables.get(`${t}Disabled`))
    ) {
      const primaryType = Array.isArray(technique.type) ? technique.type[0] : technique.type;
      const disabledText: Translatable = tr(`${elementToName[primaryType]} techniques disabled`);
      source.messages.push({
        id: getNextMessageId(),
        text: disabledText,
        bindPoint: 'technique',
        color: '#cf7713',
        lifetime: messageDuration,
      });
      source.animations.push('failedTechnique');
      // Log failed technique
      createLog({
        combatState,
        path,
        entity: source,
        message: tr(`Failed:{text}`, {
          text: disabledText,
        }),
        meta: {
          failed: true,
          failedResource: `element:${elementToName[Array.isArray(technique.type) ? technique.type[0] : technique.type]}`,
        },
      });
      return;
    }

    const dropletCost = getTechniqueDropletCost(
      technique,
      variables.get('dropletCostReduction') ?? 0,
    );
    if (dropletCost) {
      const availableDroplets = source.stats.qiDroplets ?? 0;
      const shortfall = Math.max(0, dropletCost - availableDroplets);
      const canReplaceShortfall = shortfall <= maxReplacedDropletsPerTechnique;
      const excessCostPct = variables.get('excessDropletsCost') ?? 0;
      const barrierCostPct = variables.get('excessDropletsBarrierCost') ?? 0;
      const maxBarrier = Math.max(0, variables.get('maxbarrier') ?? 0);
      const barrierCostPerDroplet = Math.ceil((maxBarrier * barrierCostPct) / 100);
      const barrierCost = shortfall * barrierCostPerDroplet;
      const hasBarrierDebt = source.buffs.some(
        (buff) => buff.name === barrierDebtBuff.name && buff.stacks > 0,
      );
      // Health replacement is limited to once per round. Barrier debt can be
      // taken on again as soon as the previous debt has been repaid.
      const excessAlreadyUsedThisRound = source.excessDropletsSpentRound === combatState.roundNum;
      const canPayWithBarrier =
        shortfall > 0 &&
        canReplaceShortfall &&
        !hasBarrierDebt &&
        barrierCostPct > 0 &&
        barrierCostPerDroplet > 0;
      const canCoverShortfall =
        shortfall === 0 ||
        canPayWithBarrier ||
        (canReplaceShortfall &&
          excessCostPct > 0 &&
          !variables.get('dropletsDisabled') &&
          !excessAlreadyUsedThisRound);

      if (variables.get('dropletsDisabled') || !canCoverShortfall) {
        source.messages.push({
          id: getNextMessageId(),
          text: tr('Insufficient Qi Droplets'),
          bindPoint: 'technique',
          color: '#cf7713',
          lifetime: messageDuration,
        });
        source.animations.push('failedTechnique');
        // Log failed technique
        createLog({
          combatState,
          entity: source,
          path,
          message: tr(`Failed:Insufficient Qi Droplets`),
          meta: { failed: true, failedResource: stanceConditionToName['Qi Droplets'] },
        });
        return;
      }

      const consumedFromPool = dropletCost - shortfall;
      const newQiDroplets = Math.max(0, availableDroplets - consumedFromPool);
      mutateCombatEntity(source, (e) => {
        e.stats.qiDroplets = newQiDroplets;
        e.qiDropletsUsed = (e.qiDropletsUsed ?? 0) + dropletCost;
      });
      source.animations.push('droplet');

      // Log Qi Droplet consumption
      createLog({
        combatState,
        path: path + '.droplet',
        entity: source,
        message: tr(`Consumed {amount} Qi Droplets`, { amount: dropletCost }),
      });

      if (canPayWithBarrier) {
        createBuff(
          { ...barrierDebtBuff, internalState: { barrierDebt: barrierCost } },
          1,
          source,
          target,
          source.animations,
          0,
          combatState,
          false,
          [],
          undefined,
          undefined,
          path + '.droplet.shortfall',
          undefined,
          'add',
          // A resource cost must not be blocked by buff interceptors.
          { instant: true },
        );
        createLog({
          combatState,
          path: path + '.droplet.shortfall',
          entity: source,
          message: tr(`Missing {amount} Qi Droplets, taking on {barrier} barrier debt`, {
            amount: shortfall,
            barrier: barrierCost,
          }),
        });
      } else if (shortfall > 0 && canCoverShortfall) {
        mutateCombatEntity(source, (e) => {
          e.excessDropletsSpentRound = combatState.roundNum;
          e.excessHpDropletsSpent = (e.excessHpDropletsSpent ?? 0) + shortfall;
        });
        createLog({
          combatState,
          path: path + '.droplet.shortfall',
          entity: source,
          message: tr(`Missing {amount} Qi Droplets, sacrificing health instead`, {
            amount: shortfall,
          }),
        });
        const hpCostPerDroplet = Math.ceil(((variables.get('maxhp') ?? 0) * excessCostPct) / 100);
        for (let i = 0; i < shortfall; i++) {
          damageSelf(
            hpCostPerDroplet,
            variables,
            source,
            target,
            'true',
            combatState,
            'Excess Qi Droplet Cost',
            itemMap[combatState.breakthrough?.qiCondensation?.art?.name ?? '']?.icon,
            undefined,
            [],
            techniqueWithPosition,
            undefined,
            path + `.droplet.shortfall.${i}`,
          );
        }
      }

      // Fire consume.qiDroplets trigger once per droplet (real + excess)
      for (let i = 0; i < dropletCost; i++) {
        triggerEffects(
          'consume.qiDroplets',
          source,
          target,
          combatState,
          [],
          techniqueWithPosition,
          undefined,
          path + `.droplet.consumeTrigger.${i}`,
        );
      }
    }

    if (technique.toxicityCost) {
      const availableToxicity = (variables.get('maxtoxicity') ?? 0) - source.stats.toxicity;
      const toxMultiplier = getToxicityMultiplier(variables.get('resistance') ?? 0);
      const toxicityCost = Math.max(1, Math.floor(technique.toxicityCost * toxMultiplier));
      if (availableToxicity < toxicityCost) {
        source.messages.push({
          id: getNextMessageId(),
          text: tr('Insufficient Toxicity'),
          bindPoint: 'technique',
          color: '#cf7713',
          lifetime: messageDuration,
        });
        source.animations.push('failedTechnique');
        // Log failed technique
        createLog({
          combatState,
          entity: source,
          path,
          message: tr(`Failed:Insufficient Toxicity`),
          meta: { failed: true, failedResource: stanceConditionToName.Toxicity },
        });
        return;
      }

      mutateCombatEntity(source, (e) => {
        e.stats.toxicity += toxicityCost;
      });
      // Log Toxicity consumption
      createLog({
        combatState,
        path,
        entity: source,
        message: tr(`Gained {amount} Toxicity`, { amount: `<num>${toxicityCost}</num>` }),
      });
    }

    if (technique.costs) {
      createLog({ combatState, entity: source, path, message: tr(`Executing technique costs`) });
      for (const cost of technique.costs) {
        if ((variables.get(cost.buff.name) ?? 0) < cost.amount) {
          source.messages.push({
            id: getNextMessageId(),
            text: tr('Insufficient {buffName}', { buffName: cost.buff.name }),
            bindPoint: 'technique',
            color: '#cf7713',
            lifetime: messageDuration,
          });
          source.animations.push('failedTechnique');
          // Log failed technique
          createLog({
            combatState,
            path,
            entity: source,
            message: tr(`Failed:Insufficient {buffName}`, { buffName: cost.buff.name }),
            meta: { failed: true, failedResource: cost.buff.name },
          });
          return;
        }

        consumeBuff(
          cost.buff.name,
          cost.amount,
          source,
          target,
          false,
          combatState,
          undefined,
          [],
          path,
        );

        triggerEffects(
          'spend.' + cost.buff.name,
          source,
          target,
          combatState,
          [],
          techniqueWithPosition,
          undefined,
          path,
        );
      }
    }

    if (technique.requirements) {
      for (const requirement of technique.requirements) {
        if (requirement.mode === 'less' || requirement.mode === 'equal') {
          if ((variables.get(requirement.buff.name) ?? 0) > requirement.amount) {
            source.messages.push({
              id: getNextMessageId(),
              text: tr('Excessive {buffName}', { buffName: requirement.buff.name }),
              bindPoint: 'technique',
              color: '#cf7713',
              lifetime: messageDuration,
            });
            source.animations.push('failedTechnique');
            // Log failed technique
            createLog({
              combatState,
              path,
              entity: source,
              message: tr(`Failed:Excessive {buffName}`, { buffName: requirement.buff.name }),
              meta: { failed: true, failedResource: requirement.buff.name },
            });
            return;
          }
        }

        if (!requirement.mode || requirement.mode === 'more' || requirement.mode === 'equal') {
          if ((variables.get(requirement.buff.name) ?? 0) < requirement.amount) {
            source.messages.push({
              id: getNextMessageId(),
              text: tr('Insufficient {buffName}', { buffName: requirement.buff.name }),
              bindPoint: 'technique',
              color: '#cf7713',
              lifetime: messageDuration,
            });
            source.animations.push('failedTechnique');
            // Log failed technique
            createLog({
              combatState,
              path,
              entity: source,
              message: tr(`Failed:Insufficient {buffName}`, { buffName: requirement.buff.name }),
              meta: { failed: true, failedResource: requirement.buff.name },
            });
            return;
          }
        }
      }
    }

    if (technique.itemCosts) {
      const inventoryItems = combatState.inventoryItems ?? [];
      const pillTracking = combatState.pillTracking ?? {};

      for (const itemCost of technique.itemCosts) {
        // Check available items (accounting for already tracked consumption)
        const availableStacks = inventoryItems
          .filter((i) => i.name === itemCost.itemName)
          .reduce((sum, i) => sum + i.stacks, 0);
        const alreadyConsumed = getConsumedCountByName(pillTracking, itemCost.itemName);

        if (availableStacks - alreadyConsumed < itemCost.amount) {
          source.messages.push({
            id: getNextMessageId(),
            text: tr('Insufficient {itemName}', { itemName: itemCost.itemName }),
            bindPoint: 'technique',
            color: '#cf7713',
            lifetime: messageDuration,
          });
          source.animations.push('failedTechnique');
          createLog({
            combatState,
            path,
            entity: source,
            message: tr(`Failed:Insufficient {itemName}`, { itemName: itemCost.itemName }),
            meta: { failed: true, failedResource: itemCost.itemName },
          });
          return;
        }

        // Bind the consumption to a specific inventory stack (lowest augment quality
        // first) so the correct stack is removed from inventory at combat end.
        const stack = pickInventoryStackForName(
          inventoryItems,
          itemCost.itemName,
          combatState.pillTracking,
        );
        combatState.pillTracking = recordConsumption(
          combatState.pillTracking,
          stack ?? { name: itemCost.itemName, stacks: 0 },
          itemCost.amount,
        );

        createLog({
          combatState,
          path,
          entity: source,
          message: tr(`Consumed {amount} {itemName}`, {
            amount: itemCost.amount,
            itemName: `<itm>${itemCost.itemName}</itm>`,
          }),
        });
      }
    }

    if (source.stats.hp <= 0) {
      createLog({
        combatState,
        path,
        entity: source,
        message: tr(`Entity died to costs, cannot act`),
      });
      return;
    }

    // One notification per paid technique, with all schools present together.
    // Hybrid techniques must not charge and release school-sequence effects twice.
    if (getBuffIndexes(source).triggerListeners['technique.schools']) {
      const schools = isOriginTechnique(technique) ? ['origin'] : getTechniqueTypes(technique);
      triggerEffects(
        'technique.schools',
        source,
        target,
        combatState,
        [],
        techniqueWithPosition,
        {
          damagingTechnique: Number(technique.effects.some((effect) => effect.kind === 'damage')),
          ...Object.fromEntries(
            [...techniqueElements, 'origin'].map((school) => [
              `school_${school}`,
              Number(schools.includes(school)),
            ]),
          ),
        },
        path,
      );
    }

    if (isOriginTechnique(technique)) {
      // Origin techniques fire a single `use.origin` trigger rather than one
      // `use.<school>` per school. They are their own category, not "all six
      // schools at once", so per-school listeners do not react to them.
      triggerEffects(
        'use.origin',
        source,
        target,
        combatState,
        [],
        techniqueWithPosition,
        undefined,
        path,
      );
    } else {
      const schools = getTechniqueTypes(technique);
      for (const school of schools) {
        triggerEffects(
          usageTriggerKey(school),
          source,
          target,
          combatState,
          [],
          techniqueWithPosition,
          undefined,
          path,
        );
      }
    }

    if (source.stats.hp <= 0) {
      createLog({
        combatState,
        path,
        entity: source,
        message: tr(`Entity died to technique use triggers, cannot act`),
      });
      return;
    }

    const effectTypes: TechniqueElement[] = getTechniqueTypes(technique);

    // Get actual variables for masteries. We layer computed power/crit onto the
    // scope below via set(); a fresh scope is returned per call so those writes
    // never touch the shared entity memo.
    variables = addPartyHpVariables(getVariablesFromEntity(source, target), source, combatState);
    let powerBuckets: PowerBuckets = {
      basePower: source.stats.power,
      enhancement: technique.enhancement ?? 0,
      buffPower: (variables.get('power') ?? 0) - source.stats.power,
      affinityMult: getTypeValueFromVariables(variables, 'Affinity', effectTypes, technique.noneType),
      boostMult: getTypeValueFromVariables(variables, 'Boost', effectTypes, technique.noneType),
      masteryMult: 0,
    };
    variables.set('power', calculatePower(powerBuckets));
    applyEnhancementToArtefactPower(variables, technique.enhancement ?? 0);

    // Totals captured after the mastery loop so the per-effect block can re-apply
    // them to the fresh per-effect scope (which discards the pre-effects writes).
    // Without these, multi-attack techniques lose the mastery crit boosts on every
    // hit beyond the first; the previous per-effect mastery loop masked this by
    // re-applying on every iteration, which was the original stacking bug.
    let totalMasteryMult = 0;
    let totalCritChanceBoost = 0;
    let totalCritMultiplierBoost = 0;
    if (technique.mastery) {
      createLog({ combatState, entity: source, path, message: tr(`Executing masteries`) });
      const allyVariables = technique.mastery.some(
        (mastery) =>
          mastery.condition !== undefined &&
          'target' in mastery.condition &&
          mastery.condition.target === 'ally',
      )
        ? getPartyTargets(source, combatState).map((ally) => getVariablesFromEntity(ally))
        : undefined;
      for (const mastery of technique.mastery) {
        if (mastery.condition) {
          if (!evaluateCondition(mastery.condition, variables, 0, undefined, allyVariables)) {
            continue;
          }
        }

        switch (mastery.kind) {
          case 'power':
            powerBuckets.masteryMult += mastery.percentage / 100;
            variables.set('power', calculatePower(powerBuckets));
            // Log mastery power boost (moved from per-effect block so it logs
            // once per technique, not once per hit. For multi-attack techniques
            // the previous per-effect logging made it look like the mastery was
            // stacking across hits.)
            createLog({
              combatState,
              path,
              entity: source,
              message: tr(`Mastery: Power boost {percentage}`, {
                percentage: `<num>${mastery.percentage}%</num>`,
              }),
            });

            break;
          case 'critchance':
            totalCritChanceBoost += mastery.percentage;
            variables.set('critchance', (variables.get('critchance') ?? 0) + mastery.percentage);
            // Log mastery crit chance boost (also moved so it logs once per technique).
            createLog({
              combatState,
              path,
              entity: source,
              message: tr(`Mastery: Crit chance boost {percentage}`, {
                percentage: `<num>${mastery.percentage}%</num>`,
              }),
            });

            break;
          case 'critmultiplier':
            totalCritMultiplierBoost += mastery.percentage;
            variables.set(
              'critmultiplier',
              (variables.get('critmultiplier') ?? 0) + mastery.percentage,
            );
            // Log mastery crit damage boost (also moved so it logs once per technique).
            createLog({
              combatState,
              path,
              entity: source,
              message: tr(`Mastery: Crit damage boost {percentage}`, {
                percentage: `<num>${mastery.percentage}%</num>`,
              }),
            });

            break;
          case 'effect':
            for (const effect of mastery.effects) {
              executeTechniqueEffect(
                effect,
                technique.enhancement ?? 0,
                variables,
                source,
                target,
                [], // Use empty array for mastery effects to avoid polluting shared animations
                combatState,
                effectTypes,
                techniqueWithPosition,
                [],
                technique.name,
                technique.icon,
                getTechniqueBackgroundGradient(technique),
                path,
              );
            }
            break;
        }
      }
      // Capture the total mastery power mult once so each of the technique's own
      // effects reuses it instead of re-applying mastery per hit. Previously the
      // per-effect block reset masteryMult to 0 and added it again on every effect,
      // which made multi-attack techniques (multiple effects = multiple attacks)
      // appear to stack mastery across hits.
      totalMasteryMult = powerBuckets.masteryMult;
    }

    // Boundary: pre-effect processing (technique costs, use-triggers, and mastery
    // effects) may have changed stats, so recapture the stat snapshot before the
    // technique's own effects run. Without this the snapshot stays frozen from the
    // pre-technique boundary, so a Surge created by one of this technique's masteries
    // would NOT boost the same technique's effects. This makes a technique's masteries
    // affect that same technique, matching pre-snapshot behaviour.
    markStatSnapshotBoundary();

    // Captured once so every effect reads the same pre-technique view, whatever its
    // siblings have consumed by then.
    const originalSnapshot = createOriginalSnapshot(
      source,
      addPartyHpVariables(getVariablesFromEntity(source, target), source, combatState),
    );

    const priorityNumber = getTechniquePriority(technique);
    source.animations.push(techniquePriorities[priorityNumber]);
    const vfxAnimationStart = source.animations.length;
    const visualEffects: TechniqueEffect[] = [];
    let lethalEffect: number | undefined;
    const activeModifiers = activeVfxModifiers(source);
    const modifierSources = source.buffs.flatMap((buff) =>
      buff.vfxModifier
        ? [{ name: buff.name, stacks: buff.stacks, modifier: buff.vfxModifier }]
        : [],
    );

    createLog({
      combatState,
      entity: source,
      path,
      message: tr(`Executing technique`),
      meta: { executedTechnique: techniqueName },
    });
    const sacrifice = { healthFraction: 0 };
    for (const effect of technique.effects) {
      markStatSnapshotBoundary();

      // currentVars is only spread into the freshly-built `variables` below,
      // never mutated directly, so the no-spread path is safe.
      const currentVars = addPartyHpVariables(
        getVariablesFromEntity(source, target),
        source,
        combatState,
      );
      // Layer the pre-technique `original_*` values onto the live scope. Separate
      // namespace, so nothing the live scope resolves collides. Shared and READ-ONLY:
      // nothing here may write through it (see the fresh-child note below).
      variables = currentVars.withOriginals(originalSnapshot);
      powerBuckets = {
        basePower: source.stats.power,
        enhancement: technique.enhancement ?? 0,
        buffPower: (variables.get('power') ?? 0) - source.stats.power,
        affinityMult: getTypeValueFromVariables(variables, 'Affinity', effectTypes, technique.noneType),
        boostMult: getTypeValueFromVariables(variables, 'Boost', effectTypes, technique.noneType),
        // Carry over the mastery mult from the pre-effects block so each of the
        // technique's own effects reuses the same mastery boost. Previously this
        // was reset to 0 here and the per-effect mastery loop re-added it on
        // every effect, which made multi-attack techniques (multiple effects =
        // multiple attacks) appear to stack mastery across hits.
        masteryMult: totalMasteryMult,
      };
      // Write the computed power/artefactpower into a FRESH child, not via
      // variables.set(): set() writes into the layer's own overrides record, and
      // the first effect's (1 + affinity/boost/mastery)-multiplied power would then
      // be seen by the next effect's `variables.get('power')` read and compound
      // across hits (issue #7252). A fresh two-key child keeps the writes local to
      // this effect while reusing the parent's cached stats (no ~200-key spread).
      // Mirrors the crit-boost child layering below.
      variables = variables.child({
        power: calculatePower(powerBuckets),
        sacrificedHealthFraction: sacrifice.healthFraction,
      });
      applyEnhancementToArtefactPower(variables, technique.enhancement ?? 0);

      // Re-apply the mastery crit boosts captured in the pre-effects block. The
      // fresh per-effect scope (currentVars.withOriginals(...)) does not carry the
      // boosts that the pre-effects mastery loop wrote onto its own (now-discarded)
      // variables instance, so without this every effect would see the entity's base
      // critchance / critmultiplier instead of the boosted values. Mirrors the
      // `masteryMult: totalMasteryMult` pattern above.
      //
      // Layer the boost as a fresh child scope rather than calling set() on the
      // existing one, for the same reason as the power write above: a set() lands
      // in that layer's overrides and the next iteration's base value would already
      // include the boost, accumulating it across hits. The fresh child keeps the
      // boost local to this effect's scope.
      if (totalCritChanceBoost !== 0 || totalCritMultiplierBoost !== 0) {
        variables = variables.child({
          critchance: (variables.get('critchance') ?? 0) + totalCritChanceBoost,
          critmultiplier: (variables.get('critmultiplier') ?? 0) + totalCritMultiplierBoost,
        });
      }

      if (source.noCrit) {
        variables.set('critchance', 0);
      }

      const targetHpBeforeEffect = target.stats.hp;
      const priorTriggeredCues =
        effect.kind === 'trigger' && technique.triggeredVfx ? new Set(source.vfxCues) : undefined;
      const damageChain = effect.kind === 'damage' ? {} : undefined;
      const executed = executeTechniqueEffect(
        effect,
        technique.enhancement ?? 0,
        variables,
        source,
        target,
        source.animations,
        combatState,
        effectTypes,
        techniqueWithPosition,
        [],
        technique.name,
        technique.icon,
        getTechniqueBackgroundGradient(technique),
        path,
        sacrifice,
        damageChain,
      );
      if (executed && priorTriggeredCues && technique.triggeredVfx && source.vfxCues)
        source.vfxCues = source.vfxCues.map((cue) =>
          priorTriggeredCues.has(cue) || cue.technique.vfx?.some((vfx) => vfx.priority)
            ? cue
            : {
                ...cue,
                technique: { ...cue.technique, vfx: technique.triggeredVfx },
              },
        );
      if (executed && !(effect.kind === 'damage' && targetHpBeforeEffect <= 0)) {
        visualEffects.push(effect);
        if (effect.kind === 'damage' && targetHpBeforeEffect > 0 && target.stats.hp <= 0)
          lethalEffect = visualEffects.length - 1;
      }

      const instantEffect =
        (effect.kind === 'buffSelf' || effect.kind === 'consumeSelf') && effect.instant;
      if (!instantEffect) {
        triggerEffects(
          usageTriggerKey(effect.kind),
          source,
          target,
          combatState,
          [],
          techniqueWithPosition,
          undefined,
          path,
          undefined,
          damageChain,
        );
        triggerEffects(
          'technique.use.' + effect.kind,
          source,
          target,
          combatState,
          [],
          techniqueWithPosition,
          undefined,
          path,
        );
      }
    }
    const attack = source.animations
      .slice(vfxAnimationStart)
      .some((animation) => animation === 'attack' || animation.startsWith('attack_'));
    if (visualEffects.length)
      (source.vfxCues ??= []).push({
        technique: { ...technique, effects: visualEffects },
        attack,
        lethalEffect,
        modifiers: [
          ...activeModifiers,
          ...modifierSources
            .filter(
              (before) =>
                before.stacks >
                (source.buffs.find((buff) => buff.name === before.name)?.stacks ?? 0),
            )
            .map((before) => before.modifier),
        ],
      });
  } finally {
    if (source.stats.hp <= 0) {
      createLog({
        combatState,
        path,
        entity: source,
        message: tr(`Entity died to technique effects, cannot act`),
      });
      return;
    }

    // Boundary: recapture stats for the post-technique buff phase (the technique
    // and its hits may have changed buffs/stats).
    markStatSnapshotBoundary();

    createLog({ combatState, entity: source, path, message: tr(`Executing post-technique buffs`) });
    const postBuffs = [...getBuffIndexes(source).afterTechnique];
    postBuffs.sort((a, b) => getEffectivePriority(b) - getEffectivePriority(a));
    doBuffs(
      postBuffs,
      (b) => b.afterTechniqueEffects ?? [],
      () => {
        const refreshed = [...getBuffIndexes(source).afterTechnique];
        refreshed.sort((a, b) => getEffectivePriority(b) - getEffectivePriority(a));
        return refreshed;
      },
    );
  }

  if (source.stats.hp > 0) {
    // Completion listeners use the same school flags as technique.schools so
    // school-specific effects can run after a technique resolves.
    const completedTechniqueSchools = isOriginTechnique(technique)
      ? ['origin']
      : getTechniqueTypes(technique);
    triggerEffects(
      techniqueCompleteTrigger,
      source,
      target,
      combatState,
      [],
      undefined,
      Object.fromEntries(
        [...techniqueElements, 'origin'].map((school) => [
          `school_${school}`,
          Number(completedTechniqueSchools.includes(school)),
        ]),
      ),
      path,
    );
  }

  source.messages.push({
    id: getNextMessageId(),
    text: technique.displayName ?? technique.name,
    bindPoint: 'technique',
    color: 'white',
    lifetime: messageDuration,
  });
  source.animations.push('bump');
};

// A technique runs in three phases (pre-technique buffs, the technique itself,
// post-technique buffs). Each is a stat-snapshot boundary: within a phase, buff
// stacks and dynamic values (hp/barrier/etc.) stay live but the expensive stat
// block (power, defense, ...) is reused from the phase start instead of being
// recomputed on every hit. The scope is balanced via finally so every early
// return inside runTechnique still ends it. See getVariablesFromEntity.
export const executeTechnique = (
  technique: Technique,
  source: CombatEntity,
  target: CombatEntity,
  roundState: EntityRoundState,
  combatState: CurrentCombatState,
  parentPath: string,
) => {
  beginStatSnapshotScope();
  try {
    runTechnique(technique, source, target, roundState, combatState, parentPath);
  } finally {
    endStatSnapshotScope();
  }
};

export const executeArtefactTechnique = (
  technique: ArtefactTechnique,
  artefact: CombatArtefact,
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
  parentPath?: string,
) => {
  if (source.stats.hp <= 0) {
    return;
  }

  const path = `${parentPath ?? 'combat'}.artefact.${artefact.name}`;

  // Log artefact technique execution
  createLog({
    combatState,
    entity: source,
    path,
    message: tr(`{source}'s Artefact: <itm>{artefactName}</itm>`, {
      source: source === combatState.playerState ? tr('Player') : tr('Enemy'),
      artefactName: artefact.name,
    }),
    meta: { techniqueName: artefact.name },
  });

  const visualEffects: TechniqueEffect[] = [];
  let lethalEffect: number | undefined;
  const modifiers = activeVfxModifiers(source);
  for (const effect of technique.effects) {
    const targetHpBeforeEffect = target.stats.hp;
    // Refresh for every effect so preceding hits can change the next hit's stats.
    const variables = addPartyHpVariables(
      getVariablesFromEntity(source, target),
      source,
      combatState,
    );
    const baseArtefactpower = variables.get('artefactpower') ?? 0;
    const realmMult = artefactPowerMult[artefact.realm];
    variables.set('base_artefactpower', baseArtefactpower);
    variables.set('artefactrealmrealmmult', realmMult);
    variables.set('base_power', baseArtefactpower);
    variables.set('artefactpower', baseArtefactpower * realmMult);
    variables.set('power', baseArtefactpower * realmMult);
    variables.set('isArtefact', 1);
    variables.set(
      'critchance',
      (variables.get('critchance') ?? 0) + (variables.get('artefactCritChance') ?? 0),
    );
    const executed = executeTechniqueEffect(
      effect,
      0,
      variables,
      source,
      target,
      artefact.animations,
      combatState,
      [],
      undefined,
      [],
      artefact.name,
      artefact.icon,
      'rgb(50,50,50)',
      path,
    );
    if (executed && !(effect.kind === 'damage' && targetHpBeforeEffect <= 0)) {
      visualEffects.push(effect);
      if (effect.kind === 'damage' && targetHpBeforeEffect > 0 && target.stats.hp <= 0)
        lethalEffect = visualEffects.length - 1;
    }
  }

  queueEmitterVfx(source, {
    technique: artefactVisualTechnique(artefact, technique, visualEffects),
    lethalEffect,
    modifiers,
    attack: visualEffects.some((effect) => effect.kind === 'damage'),
    emitter: { kind: 'artefact', name: artefact.name },
  });
  triggerEffects('use.artefact', source, target, combatState, [], undefined, undefined, path);

  artefact.animations.push('bump');
};
