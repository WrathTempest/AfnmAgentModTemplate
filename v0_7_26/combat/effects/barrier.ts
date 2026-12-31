import { calculateTechniqueCrit } from '../critBonuses';
import { Buff, CombatEntity, Technique } from '../../types';
import { formatNumber } from '../../util/formatNumber';
import { CurrentCombatState } from '../../types/combat';
import { createLog, getNextMessageId, messageDuration, getOrCreateEffectTracking } from '../utils';
import { triggerEffects } from './triggerEffects';
import { applyTechniqueAmplifiers } from './applyTechniqueAmplifiers';
import type { Translatable } from '../../types/translatable';
import { tr } from '../../util/translation';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { getBuffIndexes } from '../../util/buffIndexes';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { VariableScope, readVar } from '../../util/variableScope';
import { barrierDebtBuff } from '../barrierDebt';
import { consumeBuff } from './consumeBuff';
import {
  applyTechniqueBoosts,
  TechniqueBoostKind,
  TechniqueBoostStage,
  techniqueBoostKindToLabel,
} from '../../util/applyTechniqueBoosts';

/**
 * Calculates barrier gain with diminishing returns when exceeding max barrier.
 * Uses continuous scaling to prevent runaway barrier stacking.
 *
 * @param currentBarrier - Current barrier amount
 * @param maxBarrier - Maximum barrier before scaling applies
 * @param gainedBarrier - Raw barrier amount to add
 * @returns New barrier total after scaling
 */
function calculateBarrierGainWithScaling(
  currentBarrier: number,
  maxBarrier: number,
  gainedBarrier: number,
): number {
  const interval = Math.max(1, maxBarrier);
  const deficit = Math.max(0, -maxBarrier);
  // A negative max starts deeper in the overmax curve, even with an empty barrier pool.
  let currentBarrierRatio =
    deficit > 0 ? 1 + (currentBarrier + deficit) / interval : currentBarrier / interval;
  let gainedBarrierRatio = gainedBarrier / interval;

  // Below max barrier: fill normally up to max, then apply scaling to overflow
  if (currentBarrierRatio < 1) {
    const remainingCapacity = interval - currentBarrier;

    // Gained barrier doesn't exceed max - add normally
    if (gainedBarrier <= remainingCapacity) {
      return currentBarrier + gainedBarrier;
    }

    // Gained barrier exceeds max - fill to max, then scale the overflow
    currentBarrier = interval;
    gainedBarrierRatio -= remainingCapacity / interval;
    currentBarrierRatio = 1;
  }

  // Solve log1p(49.5 * k) / k = 5.25 so a 5,050% gain from empty reaches 625% of max.
  // Integrate across the gain so splitting it into smaller hits gives the same curve.
  const steepness = 0.6736010599288911;
  const efficiency = Math.exp(-steepness * (currentBarrierRatio - 1));
  const scaledGainedRatio = Math.log1p(gainedBarrierRatio * efficiency * steepness) / steepness;

  // Apply the scaled gain and floor the result
  const scaledGain = scaledGainedRatio * interval;
  return deficit > 0
    ? currentBarrier + Math.floor(scaledGain)
    : Math.floor(currentBarrier + scaledGain);
}

export type BarrierStage =
  | { type: 'incoming'; barrierAt: number }
  | {
      type: 'crit';
      barrierAtBefore: number;
      barrierAt: number;
      multiplier: number;
      critCount: number;
    }
  | { type: 'amplifier'; barrierAtBefore: number; barrierAt: number }
  | { type: 'barrierBoost'; barrierAtBefore: number; barrierAt: number; percent: number }
  | {
      type: 'techniqueBoost';
      kind: TechniqueBoostKind;
      barrierAtBefore: number;
      barrierAt: number;
      percent: number;
    }
  | { type: 'setupPercent'; barrierAtBefore: number; barrierAt: number; percent: number }
  | { type: 'scaling'; rawBarrier: number; scaledBarrier: number }
  | { type: 'debtRepayment'; amount: number; remaining: number }
  | {
      type: 'final';
      barrierAt: number;
      barrierBefore: number;
      barrierAfter: number;
      maxbarrier: number;
    };

export interface BarrierLogContext {
  combatState: CurrentCombatState;
  entity: CombatEntity;
  path: string;
  stages: BarrierStage[];
  activeTechnique?: Technique;
  effectName?: string;
}

export const buildBarrierLogEntries = (ctx: BarrierLogContext): void => {
  const { combatState, entity, path, stages, activeTechnique, effectName } = ctx;

  for (const stage of stages) {
    switch (stage.type) {
      case 'incoming': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(`Base Barrier: <num>{barrier}</num>`, {
            barrier: Math.floor(stage.barrierAt),
          }),
        });
        break;
      }

      case 'crit': {
        const added = Math.floor(stage.barrierAt) - Math.floor(stage.barrierAtBefore);
        const critLabel: Translatable =
          stage.critCount > 1
            ? tr(`Critical Hit x{count}`, { count: stage.critCount })
            : tr(`Critical Hit`);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `{critLabel}: (<num>{mult}x</num>). <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
            {
              critLabel,
              mult: formatNumber((Math.round(stage.multiplier * 100) / 100).toFixed(2)),
              added: Math.max(0, added),
              from: Math.floor(stage.barrierAtBefore),
              to: Math.floor(stage.barrierAt),
            },
          ),
        });
        break;
      }

      case 'amplifier': {
        const added = Math.floor(stage.barrierAt) - Math.floor(stage.barrierAtBefore);
        if (added > 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Amplifier: <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
              {
                added: Math.max(0, added),
                from: Math.floor(stage.barrierAtBefore),
                to: Math.floor(stage.barrierAt),
              },
            ),
          });
        }
        break;
      }

      case 'barrierBoost': {
        const added = Math.floor(stage.barrierAt) - Math.floor(stage.barrierAtBefore);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Barrier Boost: (<num>+{percent}%</num>). <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
            {
              percent: `${stage.percent}`,
              added: Math.max(0, added),
              from: Math.floor(stage.barrierAtBefore),
              to: Math.floor(stage.barrierAt),
            },
          ),
        });
        break;
      }

      case 'techniqueBoost': {
        const added = Math.floor(stage.barrierAt) - Math.floor(stage.barrierAtBefore);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `{label}: (<num>+{percent}%</num>). <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
            {
              label: tr(techniqueBoostKindToLabel[stage.kind]),
              percent: `${stage.percent}`,
              added: Math.max(0, added),
              from: Math.floor(stage.barrierAtBefore),
              to: Math.floor(stage.barrierAt),
            },
          ),
        });
        break;
      }

      case 'setupPercent': {
        const delta = Math.floor(stage.barrierAt) - Math.floor(stage.barrierAtBefore);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Setup Buff: (<num>{pct}%</num>). <num>{change}</num> {conditional_value}. (<num>{from}</num> → <num>{to}</num>)`,
            {
              pct: Math.round(stage.percent * 100),
              change: Math.abs(delta),
              conditional_value: tr(delta >= 0 ? 'added' : 'reduced'),
              from: Math.floor(stage.barrierAtBefore),
              to: Math.floor(stage.barrierAt),
            },
          ),
        });
        break;
      }

      case 'scaling': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Overmax Scaling: <num>{raw}</num> → <num>{scaled}</num> <muted>(diminishing returns)</muted>`,
            {
              raw: stage.rawBarrier,
              scaled: stage.scaledBarrier,
            },
          ),
        });
        break;
      }

      case 'debtRepayment': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Repaid <num>{amount}</num> barrier debt. Remaining debt: <num>{remaining}</num>`,
            {
              amount: stage.amount,
              remaining: stage.remaining,
            },
          ),
        });
        break;
      }

      case 'final': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Final barrier: <num>{barrier}</num>. Total: <num>{barrierBefore}</num> → <num>{barrierAfter}</num> (<num>{after}</num> / <num>{max}</num>)`,
            {
              barrier: stage.barrierAt,
              barrierBefore: Math.max(0, stage.barrierBefore),
              barrierAfter: Math.max(0, stage.barrierAfter),
              after: Math.max(0, stage.barrierAfter),
              max: stage.maxbarrier,
            },
          ),
          effects: {
            source: activeTechnique?.name ?? effectName ?? '',
            barrier: stage.barrierAt,
          },
        });
        break;
      }
    }
  }
};

export const barrier = (
  amount: number,
  source: CombatEntity,
  target: CombatEntity,
  variables: VariableScope,
  effectName: string | undefined,
  effectIcon: string | undefined,
  effectBackground: string | undefined,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  activeTechnique: Technique | undefined,
  parentPath: string,
  scalesOffPower: boolean = true,
  activeBuff?: Buff,
) => {
  const boostSource = activeBuff ?? activeTechnique;
  // Track barrier on the source entity (the one gaining barrier)
  const tracking = effectName
    ? getOrCreateEffectTracking(
        effectName,
        source,
        effectIcon ?? '',
        effectBackground ?? 'darkgrey',
      )
    : undefined;

  if (amount < 0) {
    amount = 0;
  }

  // Refuse to give barrier to a dead entity when the barrier is being directed
  // at someone other than the caster. Mirrors heal()'s resurrection guard
  // (issue #6447): without this, a "barrier self + allies" technique would
  // happily stack barrier on a dead lifeform (pet) sitting in the player's
  // party. Self barrier (source === target) is intentionally allowed so a
  // caster's own resurrection-style abilities still work.
  if (source !== target && source.stats.hp <= 0) {
    return;
  }

  // Only apply crits and boosts to barriers that scale off power/artefactpower.
  // Technique amplifiers run outside this block so they also intercept
  // overheal-derived barrier (which heal.ts dispatches with scalesOffPower=false).
  let didCrit = false;
  let barrierBoostApplied = 0;
  const preCritAmount = amount;
  let preAmplifiedAmount = amount;
  let preBarrierBoostAmount = amount;
  let preTechniqueBoostAmount = amount;
  let preSetupPercentAmount = amount;
  let critMultiplier = 1;
  let barrierCritCount = 1;
  let techniqueBoostStages: TechniqueBoostStage[] = [];
  if (scalesOffPower) {
    // Apply crit to barrier
    const {
      multiplier,
      critCount,
      didCrit: crit,
    } = calculateTechniqueCrit(source, variables, 'support', activeTechnique, activeBuff);
    didCrit = crit;
    critMultiplier = multiplier;
    barrierCritCount = critCount;
    amount = Math.floor(amount * multiplier);
    preAmplifiedAmount = amount;
  }

  // Apply technique amplifiers (e.g., Mirrored buff, Skin of Gold talisman).
  // Always runs so amplifiers intercept overheal-derived barrier too.
  {
    const { modifiedAmount: amplifiedAmount } = applyTechniqueAmplifiers(
      amount,
      source,
      target,
      'barrier',
      combatState,
      parentBuffs,
      activeTechnique,
      `${parentPath}.barrier`,
    );
    preBarrierBoostAmount = amplifiedAmount;
    amount = amplifiedAmount;
  }

  if (scalesOffPower) {
    // Apply barrier boost (percentage multiplier)
    const barrierBoost = readVar(variables, 'barrierBoost') ?? 0;
    if (barrierBoost) {
      amount = Math.floor(amount * (1 + barrierBoost / 100));
    }
    barrierBoostApplied = barrierBoost;
    preTechniqueBoostAmount = amount;

    // Apply technique boosts (droplet / opener / finisher) as their own stages.
    const boostResult = applyTechniqueBoosts(amount, boostSource, variables);
    amount = boostResult.amount;
    techniqueBoostStages = boostResult.stages;

    preSetupPercentAmount = amount;
  }

  let setupPercentValue: number | undefined;
  const buff = getBuffIndexes(source).setupPercent[0];
  if (buff?.setupPercent !== undefined) {
    setupPercentValue = buff.setupPercent;
    amount = Math.floor(amount * buff.setupPercent);
  }

  amount = Math.floor(amount);

  // `variables` is evaluated in the firer's context, so its maxbarrier belongs to
  // the caster. When this targets a different entity (e.g. party targeting), use
  // that entity's own max barrier instead.
  const targetMaxbarrier = getVariablesFromEntity(source, target).get('maxbarrier') ?? 0;

  const preMutationAmount = amount;
  const originalBarrier = source.stats.barrier;
  if (targetMaxbarrier < 0) {
    const reservation = source.barrierLife;
    const reservedBarrier = reservation
      ? Math.max(0, reservation.baseMaxHp - 1) * reservation.barrierPerHealth
      : 0;
    const baseCapacity = Math.max(1, source.stats.maxbarrier + reservedBarrier);
    // A deficit equal to the unmodified capacity exhausts barrier gain from every source.
    amount *= Math.max(0, 1 + targetMaxbarrier / baseCapacity);
  }

  // Apply barrier gain with diminishing returns scaling
  const barrierBeforeRepayment = calculateBarrierGainWithScaling(
    originalBarrier,
    targetMaxbarrier,
    amount,
  );
  const generatedBarrier = Math.floor(barrierBeforeRepayment - originalBarrier);
  const debtBuff = source.buffs.find(
    (buff) => buff.name === barrierDebtBuff.name && buff.stacks > 0,
  );
  const barrierDebt = debtBuff?.internalState?.barrierDebt ?? 0;
  const barrierDebtRepayment = Math.min(barrierDebt, generatedBarrier);
  const remainingBarrierDebt = barrierDebt - barrierDebtRepayment;
  const actualGainedBarrier = generatedBarrier - barrierDebtRepayment;
  const newBarrier = barrierBeforeRepayment - barrierDebtRepayment;
  if (tracking) {
    tracking.barrier += actualGainedBarrier;
  }

  mutateCombatEntity(source, (e) => {
    e.stats.barrier = newBarrier;
    if (debtBuff && barrierDebtRepayment > 0) {
      const activeDebtBuff = e.buffs.find((buff) => buff.name === debtBuff.name);
      if (activeDebtBuff) {
        activeDebtBuff.internalState = {
          ...(activeDebtBuff.internalState ?? {}),
          barrierDebt: remainingBarrierDebt,
        };
      }
    }
  });

  if (debtBuff && remainingBarrierDebt <= 0) {
    consumeBuff(
      debtBuff.name,
      debtBuff.stacks,
      source,
      target,
      true,
      combatState,
      undefined,
      parentBuffs,
      `${parentPath}.barrier`,
    );
  }

  source.messages.push({
    id: getNextMessageId(),
    text: tr('+{actualGainedBarrier}{conditional_value}', {
      actualGainedBarrier: actualGainedBarrier,
      conditional_value: didCrit ? '!' : '',
    }),
    bindPoint: 'hp',
    resource: 'barrier',
    amount: actualGainedBarrier,
    critCount: didCrit ? 1 : 0,
    color: '#1b8fb5',
    lifetime: messageDuration,
  });
  source.animations.push('barrier');

  // === Sequential barrier breakdown ===
  const barrierStages: BarrierStage[] = [];

  barrierStages.push({ type: 'incoming', barrierAt: preCritAmount });

  if (scalesOffPower) {
    if (didCrit) {
      barrierStages.push({
        type: 'crit',
        barrierAtBefore: preCritAmount,
        barrierAt: preAmplifiedAmount,
        multiplier: critMultiplier,
        critCount: barrierCritCount,
      });
    }

    if (barrierBoostApplied > 0) {
      barrierStages.push({
        type: 'barrierBoost',
        barrierAtBefore: preBarrierBoostAmount,
        barrierAt: preTechniqueBoostAmount,
        percent: barrierBoostApplied,
      });
    }

    for (const bs of techniqueBoostStages) {
      barrierStages.push({
        type: 'techniqueBoost',
        kind: bs.kind,
        barrierAtBefore: bs.before,
        barrierAt: bs.after,
        percent: bs.percent,
      });
    }
  }

  if (preBarrierBoostAmount !== preAmplifiedAmount) {
    barrierStages.push({
      type: 'amplifier',
      barrierAtBefore: preAmplifiedAmount,
      barrierAt: preBarrierBoostAmount,
    });
  }

  if (setupPercentValue !== undefined && preSetupPercentAmount !== preMutationAmount) {
    barrierStages.push({
      type: 'setupPercent',
      barrierAtBefore: preSetupPercentAmount,
      barrierAt: preMutationAmount,
      percent: setupPercentValue,
    });
  }

  if (generatedBarrier < preMutationAmount) {
    barrierStages.push({
      type: 'scaling',
      rawBarrier: preMutationAmount,
      scaledBarrier: generatedBarrier,
    });
  }

  if (barrierDebtRepayment > 0) {
    barrierStages.push({
      type: 'debtRepayment',
      amount: barrierDebtRepayment,
      remaining: remainingBarrierDebt,
    });
  }

  barrierStages.push({
    type: 'final',
    barrierAt: actualGainedBarrier,
    barrierBefore: originalBarrier,
    barrierAfter: source.stats.barrier,
    maxbarrier: targetMaxbarrier ?? 0,
  });

  buildBarrierLogEntries({
    combatState,
    entity: source,
    path: `${parentPath}.barrier`,
    stages: barrierStages,
    activeTechnique,
    effectName,
  });

  if (originalBarrier < targetMaxbarrier && source.stats.barrier >= targetMaxbarrier) {
    triggerEffects(
      'fullBarrier',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      undefined,
      `${parentPath}.barrier`,
    );
  }

  if (preMutationAmount > 0) {
    // `use.barrier` is fired by the generic effect-kind dispatch in
    // executeBuff / executeTechnique. We fire `barrierGained` here as a
    // dedicated trigger that carries the pre-scaling barrier attempt
    // (post-crit / amplifier / boost, pre-diminishing-returns) as
    // `barrierAmount` context. Passing the attempted rather than the
    // applied amount lets listeners like Twin Pulse grant 40% of what the
    // caster tried to gain, instead of 40% of the much smaller amount
    // surviving diminishing returns. The trigger fires whenever any
    // positive barrier was attempted; downstream listeners that need the
    // actually-applied value can read it off the entity's stats.
    triggerEffects(
      'barrierGained',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        barrierAmount: preMutationAmount,
      },
      `${parentPath}.barrier`,
    );
  }

  if (didCrit && preMutationAmount > 0) {
    triggerEffects(
      'critBarrier',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        barrierAmount: preMutationAmount,
      },
      `${parentPath}.barrier`,
    );
  }
};
