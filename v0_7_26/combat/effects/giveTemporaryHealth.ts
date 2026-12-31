import { calculateTechniqueCrit } from '../critBonuses';
import { Buff, CombatEntity, Technique } from '../../types';
import { formatNumber } from '../../util/formatNumber';
import { CurrentCombatState } from '../../types/combat';
import { createLog, getNextMessageId, messageDuration, getOrCreateEffectTracking } from '../utils';
import { applyTechniqueAmplifiers } from './applyTechniqueAmplifiers';
import { triggerEffects } from './triggerEffects';
import type { Translatable } from '../../types/translatable';
import { tr } from '../../util/translation';
import { mutateCombatResources } from '../../util/mutateCombatEntity';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { VariableScope, readVar } from '../../util/variableScope';
import {
  applyTechniqueBoosts,
  TechniqueBoostKind,
  TechniqueBoostStage,
  techniqueBoostKindToLabel,
} from '../../util/applyTechniqueBoosts';

export type TempHealthStage =
  | { type: 'incoming'; tempAt: number }
  | { type: 'crit'; tempAtBefore: number; tempAt: number; multiplier: number; critCount: number }
  | { type: 'amplifier'; tempAtBefore: number; tempAt: number }
  | { type: 'temphpBoost'; tempAtBefore: number; tempAt: number; percent: number }
  | {
      type: 'techniqueBoost';
      kind: TechniqueBoostKind;
      tempAtBefore: number;
      tempAt: number;
      percent: number;
    }
  | { type: 'capped'; rawGain: number; cappedGain: number; maxhp: number }
  | {
      type: 'final';
      tempAt: number;
      tempBefore: number;
      tempAfter: number;
      maxhp: number;
      entityType: string;
    };

export interface TempHealthLogContext {
  combatState: CurrentCombatState;
  entity: CombatEntity;
  path: string;
  stages: TempHealthStage[];
  activeTechnique?: Technique;
  effectName?: string;
}

export const buildTempHealthLogEntries = (ctx: TempHealthLogContext): void => {
  const { combatState, entity, path, stages, activeTechnique, effectName } = ctx;

  for (const stage of stages) {
    switch (stage.type) {
      case 'incoming': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(`Base Temp Health: <num>{amount}</num>`, {
            amount: Math.floor(stage.tempAt),
          }),
        });
        break;
      }

      case 'crit': {
        const added = Math.floor(stage.tempAt) - Math.floor(stage.tempAtBefore);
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
              from: Math.floor(stage.tempAtBefore),
              to: Math.floor(stage.tempAt),
            },
          ),
        });
        break;
      }

      case 'amplifier': {
        const added = Math.floor(stage.tempAt) - Math.floor(stage.tempAtBefore);
        if (added > 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Amplifier: <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
              {
                added: Math.max(0, added),
                from: Math.floor(stage.tempAtBefore),
                to: Math.floor(stage.tempAt),
              },
            ),
          });
        }
        break;
      }

      case 'temphpBoost': {
        const added = Math.floor(stage.tempAt) - Math.floor(stage.tempAtBefore);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Temporary Health Boost: (<num>+{percent}%</num>). <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
            {
              percent: `${stage.percent}`,
              added: Math.max(0, added),
              from: Math.floor(stage.tempAtBefore),
              to: Math.floor(stage.tempAt),
            },
          ),
        });
        break;
      }

      case 'techniqueBoost': {
        const added = Math.floor(stage.tempAt) - Math.floor(stage.tempAtBefore);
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
              from: Math.floor(stage.tempAtBefore),
              to: Math.floor(stage.tempAt),
            },
          ),
        });
        break;
      }

      case 'capped': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Capped at max HP: <num>{raw}</num> attempted, <num>{capped}</num> applied. (Max: <num>{max}</num>)`,
            {
              raw: stage.rawGain,
              capped: stage.cappedGain,
              max: stage.maxhp,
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
            `Final temp health: <num>{amount}</num>. {entityType} Temp HP: <num>{before}</num> → <num>{after}</num> (<num>{current}</num> / <num>{max}</num>)`,
            {
              amount: stage.tempAt,
              entityType: stage.entityType,
              before: Math.max(0, stage.tempBefore),
              after: Math.max(0, stage.tempAfter),
              current: Math.max(0, stage.tempAfter),
              max: stage.maxhp,
            },
          ),
          effects: {
            source: activeTechnique?.name ?? effectName ?? '',
            temporaryHealth: stage.tempAt,
          },
        });
        break;
      }
    }
  }
};

export const giveTemporaryHealth = (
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

  // Refuse to give temporary health to a dead entity when the temp HP is being
  // directed at someone other than the caster. Mirrors heal()'s resurrection
  // guard (issue #6447): without this, a "temp HP self + allies" technique would
  // happily stack temp HP on a dead lifeform (pet) sitting in the player's
  // party. Self temp HP (source === target) is intentionally allowed so a
  // caster's own resurrection-style abilities still work.
  if (source !== target && source.stats.hp <= 0) {
    return;
  }

  const preCritAmount = amount;
  let didCrit = false;
  let critMultiplier = 1;
  let tempCritCount = 1;
  let preAmplifiedAmount = amount;
  let preBoostAmount = amount;
  let postTemphpBoostAmount = amount;
  let boostApplied = 0;
  let techniqueBoostStages: TechniqueBoostStage[] = [];

  if (scalesOffPower) {
    const {
      multiplier,
      critCount,
      didCrit: crit,
    } = calculateTechniqueCrit(source, variables, 'support', activeTechnique, activeBuff);
    didCrit = crit;
    critMultiplier = multiplier;
    tempCritCount = critCount;
    amount = Math.floor(amount * multiplier);

    preAmplifiedAmount = amount;
    const { modifiedAmount: amplifiedAmount } = applyTechniqueAmplifiers(
      amount,
      source,
      target,
      'tempHealth',
      combatState,
      parentBuffs,
      activeTechnique,
      `${parentPath}.giveTemporaryHealth`,
    );
    amount = amplifiedAmount;

    preBoostAmount = amount;
    const temphpBoost = readVar(variables, 'temphpBoost') ?? 0;
    if (temphpBoost) {
      amount = Math.floor(amount * (1 + temphpBoost / 100));
      // A negative boost can otherwise turn a temp health gain into a loss.
      // Match Healing Boost's floor at zero so this modifier only reduces the
      // amount granted.
      if (amount < 0) {
        amount = 0;
      }
    }
    boostApplied = temphpBoost;
    postTemphpBoostAmount = amount;

    const boostResult = applyTechniqueBoosts(amount, boostSource, variables);
    amount = boostResult.amount;
    techniqueBoostStages = boostResult.stages;

    // Keep any other amount modifiers from converting a grant into lost temp HP.
    if (amount < 0) {
      amount = 0;
    }
  }

  // `variables` is evaluated in the firer's context, so its maxhp belongs to the
  // healer. When this targets a different entity (e.g. party targeting), cap
  // against that entity's own max HP instead.
  amount = Math.floor(amount);

  const maxhp = getVariablesFromEntity(source, target).get('maxhp') ?? source.stats.maxhp;
  const currentTemp = source.stats.temphp;
  const wasAtMax = currentTemp >= maxhp;
  const actualGain = Math.min(amount, maxhp - currentTemp);

  if (tracking) {
    tracking.temphp += actualGain;
  }

  mutateCombatResources(source, (stats) => {
    stats.temphp = Math.min(stats.temphp + amount, maxhp);
  });

  source.messages.push({
    id: getNextMessageId(),
    text: tr('+{amount}{conditional_value} (temp)', {
      amount: Math.max(0, actualGain),
      conditional_value: didCrit ? '!' : '',
    }),
    bindPoint: 'hp',
    resource: 'temphp',
    amount: Math.max(0, actualGain),
    critCount: didCrit ? 1 : 0,
    color: '#DAA520',
    lifetime: messageDuration,
  });

  source.animations.push('heal');

  // === Sequential temp health breakdown ===
  const tempStages: TempHealthStage[] = [];

  tempStages.push({ type: 'incoming', tempAt: preCritAmount });

  if (scalesOffPower) {
    if (didCrit) {
      tempStages.push({
        type: 'crit',
        tempAtBefore: preCritAmount,
        tempAt: preAmplifiedAmount,
        multiplier: critMultiplier,
        critCount: tempCritCount,
      });
    }

    if (preBoostAmount !== preAmplifiedAmount) {
      tempStages.push({
        type: 'amplifier',
        tempAtBefore: preAmplifiedAmount,
        tempAt: preBoostAmount,
      });
    }

    if (boostApplied > 0) {
      tempStages.push({
        type: 'temphpBoost',
        tempAtBefore: preBoostAmount,
        tempAt: postTemphpBoostAmount,
        percent: boostApplied,
      });
    }

    for (const bs of techniqueBoostStages) {
      tempStages.push({
        type: 'techniqueBoost',
        kind: bs.kind,
        tempAtBefore: bs.before,
        tempAt: bs.after,
        percent: bs.percent,
      });
    }
  }

  if (actualGain < amount) {
    tempStages.push({
      type: 'capped',
      rawGain: amount,
      cappedGain: actualGain,
      maxhp,
    });
  }

  tempStages.push({
    type: 'final',
    tempAt: actualGain,
    tempBefore: currentTemp,
    tempAfter: source.stats.temphp,
    maxhp,
    entityType: source.entityType ?? 'Enemy',
  });

  buildTempHealthLogEntries({
    combatState,
    entity: source,
    path: `${parentPath}.giveTemporaryHealth`,
    stages: tempStages,
    activeTechnique,
    effectName,
  });

  if (amount > 0) {
    // `use.temporaryHealth` is already fired by the generic effect-kind dispatch in
    // executeBuff / executeTechnique. We fire `temporaryHealthGained` here as a
    // dedicated trigger that carries the pre-cap temporary health attempt
    // (post-crit / amplifier / boost, pre-maxhp-cap) as `tempAmount` context.
    // Passing the attempted rather than the applied amount lets listeners
    // like Twin Pulse react even when the source was already at its temp HP
    // cap (the gain is clamped and `actualGain` becomes 0), so the
    // 40%-to-allies reaction still fires.
    triggerEffects(
      'temporaryHealthGained',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      { tempAmount: amount },
      `${parentPath}.giveTemporaryHealth`,
    );
    if (didCrit) {
      triggerEffects(
        'critTempHealth',
        source,
        target,
        combatState,
        parentBuffs,
        activeTechnique,
        { tempAmount: amount },
        `${parentPath}.giveTemporaryHealth`,
      );
    }
  }

  if (!wasAtMax && source.stats.temphp >= maxhp) {
    triggerEffects(
      'fullTempHealth',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      undefined,
      `${parentPath}.giveTemporaryHealth`,
    );
  }

  if (wasAtMax && source.stats.temphp >= maxhp) {
    triggerEffects(
      'overTempHealth',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      undefined,
      `${parentPath}.giveTemporaryHealth`,
    );
  }
};
