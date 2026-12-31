import { calculateTechniqueCrit } from '../critBonuses';
import { Buff, CombatEntity, Technique } from '../../types';
import { formatNumber } from '../../util/formatNumber';
import { CurrentCombatState } from '../../types/combat';
import { createLog, getNextMessageId, messageDuration, getOrCreateEffectTracking } from '../utils';
import { triggerEffects } from './triggerEffects';
import { barrier } from './barrier';
import { giveTemporaryHealth } from './giveTemporaryHealth';
import { applyTechniqueAmplifiers } from './applyTechniqueAmplifiers';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat } from '../../util/translation';
import { mutateCombatResources } from '../../util/mutateCombatEntity';
import { getBuffIndexes } from '../../util/buffIndexes';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { VariableScope, readVar } from '../../util/variableScope';
import {
  applyTechniqueBoosts,
  TechniqueBoostKind,
  TechniqueBoostStage,
  techniqueBoostKindToLabel,
} from '../../util/applyTechniqueBoosts';

export type HealStage =
  | { type: 'incoming'; healAt: number }
  | { type: 'crit'; healAtBefore: number; healAt: number; multiplier: number; critCount: number }
  | { type: 'amplifier'; healAtBefore: number; healAt: number }
  | { type: 'healingBoost'; healAtBefore: number; healAt: number; percent: number }
  | {
      type: 'techniqueBoost';
      kind: TechniqueBoostKind;
      healAtBefore: number;
      healAt: number;
      percent: number;
    }
  | { type: 'setupPercent'; healAtBefore: number; healAt: number; percent: number }
  | {
      type: 'overheal';
      rawHeal: number;
      cappedHeal: number;
      barrierConverted: number;
      percent: number;
    }
  | {
      type: 'vitalOverheal';
      rawHeal: number;
      cappedHeal: number;
      tempHealthConverted: number;
      percent: number;
    }
  | {
      type: 'final';
      healAt: number;
      hpBefore: number;
      hpAfter: number;
      maxhp: number;
      entityType: string;
    }
  | {
      type: 'nullified';
      healAt: number;
      hpBefore: number;
      maxhp: number;
      entityType: string;
    };

export interface HealLogContext {
  combatState: CurrentCombatState;
  entity: CombatEntity;
  path: string;
  stages: HealStage[];
  activeTechnique?: Technique;
  effectName?: string;
}

export const buildHealLogEntries = (ctx: HealLogContext): void => {
  const { combatState, entity, path, stages, activeTechnique, effectName } = ctx;

  for (const stage of stages) {
    switch (stage.type) {
      case 'incoming': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(`Base Heal: <num>{heal}</num>`, {
            heal: Math.floor(stage.healAt),
          }),
        });
        break;
      }

      case 'crit': {
        const added = Math.floor(stage.healAt) - Math.floor(stage.healAtBefore);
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
              from: Math.floor(stage.healAtBefore),
              to: Math.floor(stage.healAt),
            },
          ),
        });
        break;
      }

      case 'amplifier': {
        const added = Math.floor(stage.healAt) - Math.floor(stage.healAtBefore);
        if (added > 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Amplifier: <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
              {
                added: Math.max(0, added),
                from: Math.floor(stage.healAtBefore),
                to: Math.floor(stage.healAt),
              },
            ),
          });
        }
        break;
      }

      case 'healingBoost': {
        const added = Math.floor(stage.healAt) - Math.floor(stage.healAtBefore);
        const changeLabel = tr(added >= 0 ? 'added' : 'reduced');
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Healing Boost: (<num>{percent}%</num>). <num>{added}</num> {changeLabel}. (<num>{from}</num> → <num>{to}</num>)`,
            {
              percent: `${stage.percent}`,
              added: Math.abs(added),
              changeLabel,
              from: Math.floor(stage.healAtBefore),
              to: Math.floor(stage.healAt),
            },
          ),
        });
        break;
      }

      case 'techniqueBoost': {
        const added = Math.floor(stage.healAt) - Math.floor(stage.healAtBefore);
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
              from: Math.floor(stage.healAtBefore),
              to: Math.floor(stage.healAt),
            },
          ),
        });
        break;
      }

      case 'setupPercent': {
        const delta = Math.floor(stage.healAt) - Math.floor(stage.healAtBefore);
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
              from: Math.floor(stage.healAtBefore),
              to: Math.floor(stage.healAt),
            },
          ),
        });
        break;
      }

      case 'overheal': {
        const overhealParts: Translatable[] = [
          tr(
            `Bulwark Overheal (<num>{pct}%</num>): <num>{raw}</num> attempted, <num>{capped}</num> applied.`,
            {
              pct: stage.percent,
              raw: stage.rawHeal,
              capped: stage.cappedHeal,
            },
          ),
        ];
        if (stage.barrierConverted > 0) {
          overhealParts.push(
            tr(` <num>{barrier}</num> excess → barrier.`, {
              barrier: stage.barrierConverted,
            }),
          );
        }
        createLog({ combatState, entity, path, message: trConcat(overhealParts) });
        break;
      }

      case 'vitalOverheal': {
        const vitalParts: Translatable[] = [
          tr(
            `Vital Overheal (<num>{pct}%</num>): <num>{raw}</num> attempted, <num>{capped}</num> applied.`,
            {
              pct: stage.percent,
              raw: stage.rawHeal,
              capped: stage.cappedHeal,
            },
          ),
        ];
        if (stage.tempHealthConverted > 0) {
          vitalParts.push(
            tr(` <num>{temp}</num> excess → temporary health.`, {
              temp: stage.tempHealthConverted,
            }),
          );
        }
        createLog({ combatState, entity, path, message: trConcat(vitalParts) });
        break;
      }

      case 'final': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Final heal: <num>{heal}</num>. {entityType} HP: <num>{hpBefore}</num> → <num>{hpAfter}</num> (<num>{hp}</num> / <num>{maxhp}</num>)`,
            {
              heal: stage.healAt,
              entityType: stage.entityType,
              hpBefore: stage.hpBefore,
              hpAfter: stage.hpAfter,
              hp: stage.hpAfter,
              maxhp: stage.maxhp,
            },
          ),
          effects: { source: activeTechnique?.name ?? effectName ?? '', healing: stage.healAt },
        });
        break;
      }

      case 'nullified': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Heal nullified: modifiers reduced healing to <num>{amount}</num>. {entityType} HP: <num>{hp}</num> / <num>{maxhp}</num>`,
            {
              amount: stage.healAt,
              entityType: stage.entityType,
              hp: stage.hpBefore,
              maxhp: stage.maxhp,
            },
          ),
          effects: { source: activeTechnique?.name ?? effectName ?? '', healing: stage.healAt },
        });
        break;
      }
    }
  }
};

export const heal = (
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
  affectedByHealingBoost: boolean = true,
  activeBuff?: Buff,
  // The dispatch's original target (e.g. the technique's target or the
  // trigger's source, which is the enemy the caster is interacting with). The
  // `healthHealed` / `overHeal` / `fullHeal` triggers are fired with this as
  // their target rather than the heal's `target`, so triggered `damage` effects
  // (e.g. Sanguine Wrath, Deadly Pulse) hit the enemy instead of a friendly.
  // This matters for both self-heals (`target` is the healer themselves) and
  // party heals onto a distinct member (`target` is the healer/caster, a
  // friendly of the healed member). Only bypassed when no dispatchTarget was
  // supplied or it is the healed entity itself.
  dispatchTarget?: CombatEntity,
) => {
  const boostSource = activeBuff ?? activeTechnique;
  // Track healing on the source entity (the healer)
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

  // The trigger's target is the dispatch's original target (the enemy) whenever
  // one is supplied and it isn't the healed entity itself, so a buff reacting to
  // `healthHealed` / `overHeal` with `damage` hits the enemy rather than a
  // friendly. This covers self-heals (heal `target` === source, the healer) and
  // party heals onto a distinct member (heal `target` === the caster, a friendly
  // of the member). Without this, a party heal onto a figment fires the
  // figment's `overHeal` reaction (e.g. Sanguine Wrath, Deadly Pulse) against
  // the caster, so the pet damages the player.
  const healthHealedTarget =
    dispatchTarget !== undefined && dispatchTarget !== source ? dispatchTarget : target;

  // Refuse to resurrect a dead entity when the heal is being directed at
  // someone other than the caster. Resurrection is the exclusive job of the
  // endureDefeat pipeline (driven by the `endurePercent` buff); allowing a
  // plain party-targeting heal to add HP to a 0-HP target would let any
  // "heal self and allies" technique bring a dead lifeform back into the
  // fight. Self heals (source === target) are intentionally exempt so that
  // a caster's own resurrection-style abilities still work. The heal is
  // applied from the caster's current HP, so it only resurrects when the
  // heal amount is large enough to overcome the deficit.
  if (source !== target && source.stats.hp <= 0) {
    return;
  }

  // Healing Boost runs outside the scalesOffPower gate so flat reactive heals
  // like Armour Construct receive it. Max-health percentage heals opt out at
  // their effect dispatch sites.
  let didCrit = false;
  let healingBoostApplied = 0;
  const preCritAmount = amount;
  let preAmplifiedAmount = amount;
  let postAmplifiedAmount = amount;
  let preHealingBoostAmount = amount;
  let preTechniqueBoostAmount = amount;
  let preSetupPercentAmount = amount;
  let critMultiplier = 1;
  let healCritCount = 1;
  let techniqueBoostStages: TechniqueBoostStage[] = [];
  if (scalesOffPower) {
    // Apply crit to healing
    const {
      multiplier,
      critCount,
      didCrit: crit,
    } = calculateTechniqueCrit(source, variables, 'support', activeTechnique, activeBuff);
    didCrit = crit;
    critMultiplier = multiplier;
    healCritCount = critCount;
    amount = Math.floor(amount * multiplier);

    // Apply technique amplifiers (e.g., Mirrored buff)
    const { modifiedAmount: amplifiedAmount } = applyTechniqueAmplifiers(
      amount,
      source,
      target,
      'heal',
      combatState,
      parentBuffs,
      activeTechnique,
      `${parentPath}.heal`,
    );
    preAmplifiedAmount = amount;
    amount = amplifiedAmount;
    postAmplifiedAmount = amount;

    // Apply technique boosts (droplet / opener / finisher) as their own stages.
    const boostResult = applyTechniqueBoosts(amount, boostSource, variables);
    amount = boostResult.amount;
    techniqueBoostStages = boostResult.stages;

    preSetupPercentAmount = amount;
  }

  // Healing Boost does not modify heals based on a percentage of max health.
  preHealingBoostAmount = amount;
  const healingBoost = readVar(variables, 'healingBoost') ?? 0;
  if (affectedByHealingBoost && healingBoost) {
    amount = Math.floor(amount * (1 + healingBoost / 100));
    // Clamp to 0 so a negative healing boost (e.g. Bloom Saturation) cannot
    // turn the heal into self-damage when the multiplier wipes it out.
    if (amount < 0) {
      amount = 0;
    }
  }
  healingBoostApplied = affectedByHealingBoost ? healingBoost : 0;
  preTechniqueBoostAmount = amount;

  let setupPercentValue: number | undefined;
  const buff = getBuffIndexes(source).setupPercent[0];
  if (buff?.setupPercent !== undefined) {
    setupPercentValue = buff.setupPercent;
    amount = Math.floor(amount * buff.setupPercent);
  }

  amount = Math.floor(amount);

  // === Sequential healing breakdown (pre-mutation) ===
  // Build the incoming / modifier stages up front so the early-out below can
  // emit them alongside a 'nullified' final stage, and so the normal flow can
  // re-use the same stages for the pre-overheal breakdown.
  const healStages: HealStage[] = [];

  healStages.push({ type: 'incoming', healAt: preCritAmount });

  if (scalesOffPower) {
    if (didCrit) {
      healStages.push({
        type: 'crit',
        healAtBefore: preCritAmount,
        healAt: preAmplifiedAmount,
        multiplier: critMultiplier,
        critCount: healCritCount,
      });
    }

    if (postAmplifiedAmount !== preAmplifiedAmount) {
      healStages.push({
        type: 'amplifier',
        healAtBefore: preAmplifiedAmount,
        healAt: postAmplifiedAmount,
      });
    }

    for (const bs of techniqueBoostStages) {
      healStages.push({
        type: 'techniqueBoost',
        kind: bs.kind,
        healAtBefore: bs.before,
        healAt: bs.after,
        percent: bs.percent,
      });
    }
  }

  if (healingBoostApplied !== 0 && preHealingBoostAmount !== preTechniqueBoostAmount) {
    healStages.push({
      type: 'healingBoost',
      healAtBefore: preHealingBoostAmount,
      healAt: preTechniqueBoostAmount,
      percent: healingBoostApplied,
    });
  }

  if (setupPercentValue !== undefined && preSetupPercentAmount !== amount) {
    healStages.push({
      type: 'setupPercent',
      healAtBefore: preSetupPercentAmount,
      healAt: amount,
      percent: setupPercentValue,
    });
  }

  // === Early-out: heal is nullified by modifiers ===
  // After applying crit, amplifier, healing boost, technique boosts, and setup
  // percent, the post-modifier amount may be zero or negative (e.g. a heavy
  // healing debuff from Curse of Edict or Forbidden Aid reduced the heal). In
  // that case the heal can't move HP at all, so don't touch HP, don't compute
  // overheal/vital overheal, don't push the floating heal number, and don't
  // fire `healthHealed` / `critHeal` triggers. Log a "nullified" line so the
  // player can see why the heal disappeared.
  if (amount <= 0) {
    healStages.push({
      type: 'nullified',
      healAt: amount,
      hpBefore: source.stats.hp,
      maxhp: getVariablesFromEntity(source, target).get('maxhp') ?? source.stats.maxhp,
      entityType: source.entityType ?? 'Enemy',
    });
    buildHealLogEntries({
      combatState,
      entity: source,
      path: `${parentPath}.heal`,
      stages: healStages,
      activeTechnique,
      effectName,
    });
    return;
  }

  // `variables` is evaluated in the firer's context, so `variables.maxhp` is the
  // healer's max HP. When the heal targets a different entity (e.g. party
  // targeting heals a companion), clamp against that entity's own max HP instead.
  const targetMaxhp = getVariablesFromEntity(source, target).get('maxhp') ?? 0;

  const overheal = readVar(variables, 'overheal') ?? 0;
  const vitalOverheal = readVar(variables, 'vitalOverheal') ?? 0;
  const preMutationAmount = amount;
  const originalHp = source.stats.hp;
  let overhealAmount = 0;
  let vitalOverhealAmount = 0;
  mutateCombatResources(source, (stats) => {
    stats.hp += amount;
    if (stats.hp > targetMaxhp) {
      const excessHealing = stats.hp - targetMaxhp;
      if (overheal > 0) {
        overhealAmount = Math.floor(excessHealing * (overheal / 100));
      }
      if (vitalOverheal > 0) {
        vitalOverhealAmount = Math.floor(excessHealing * (vitalOverheal / 100));
      }
      amount = targetMaxhp - originalHp;
      stats.hp = targetMaxhp;
    }
  });

  // Effect tracking reports health actually restored. Attempted healing above
  // max HP belongs to the overheal/barrier/temp-health channels below and must
  // not inflate ordinary healing totals.
  if (tracking) {
    tracking.healing += Math.max(0, amount);
  }

  source.messages.push({
    id: getNextMessageId(),
    text: tr('+{amount}{conditional_value}', {
      amount: amount,
      conditional_value: didCrit ? '!' : '',
    }),
    bindPoint: 'hp',
    resource: 'hp',
    amount,
    critCount: didCrit ? 1 : 0,
    color: '#1bb544',
    lifetime: messageDuration,
  });

  source.animations.push('heal');

  // Emit the pre-overheal heal breakdown first. The overheal/vitalOverheal
  // lines and the final line are emitted afterwards so the barrier /
  // temporary-health breakdowns they produce can be nested as their children.
  buildHealLogEntries({
    combatState,
    entity: source,
    path: `${parentPath}.heal`,
    stages: healStages,
    activeTechnique,
    effectName,
  });

  // Overheal → barrier. The overheal line is logged at the heal level, then the
  // barrier's own breakdown is parented to it (path `${...}.heal.overheal.*`) so
  // it renders as a child of the "excess → barrier" line that produced it.
  if (preMutationAmount > amount && overheal > 0) {
    buildHealLogEntries({
      combatState,
      entity: source,
      path: `${parentPath}.heal`,
      stages: [
        {
          type: 'overheal',
          rawHeal: preMutationAmount,
          cappedHeal: amount,
          barrierConverted: overhealAmount,
          percent: overheal,
        },
      ],
      activeTechnique,
      effectName,
    });

    if (overhealAmount > 0) {
      barrier(
        overhealAmount,
        source,
        target,
        variables,
        effectName,
        effectIcon,
        effectBackground,
        combatState,
        parentBuffs,
        activeTechnique,
        `${parentPath}.heal.overheal`,
        false,
        activeBuff,
      );
    }
  }

  // Vital Overheal → temporary health. Same nesting treatment as overheal so the
  // temporary-health breakdown renders as a child of its "excess → temporary
  // health" line.
  if (preMutationAmount > amount && vitalOverheal > 0) {
    buildHealLogEntries({
      combatState,
      entity: source,
      path: `${parentPath}.heal`,
      stages: [
        {
          type: 'vitalOverheal',
          rawHeal: preMutationAmount,
          cappedHeal: amount,
          tempHealthConverted: vitalOverhealAmount,
          percent: vitalOverheal,
        },
      ],
      activeTechnique,
      effectName,
    });

    if (vitalOverhealAmount > 0) {
      giveTemporaryHealth(
        vitalOverhealAmount,
        source,
        target,
        variables,
        effectName,
        effectIcon,
        effectBackground,
        combatState,
        parentBuffs,
        activeTechnique,
        `${parentPath}.heal.vitalOverheal`,
        false,
        activeBuff,
      );
    }
  }

  buildHealLogEntries({
    combatState,
    entity: source,
    path: `${parentPath}.heal`,
    stages: [
      {
        type: 'final',
        healAt: amount,
        hpBefore: originalHp,
        hpAfter: source.stats.hp,
        maxhp: targetMaxhp ?? source.stats.maxhp,
        entityType: source.entityType ?? 'Enemy',
      },
    ],
    activeTechnique,
    effectName,
  });

  if (preMutationAmount > 0) {
    // `use.heal` is already fired by the generic effect-kind dispatch in
    // executeBuff / executeTechnique. We fire `healthHealed` here as a
    // dedicated trigger that carries the pre-cap heal attempt
    // (post-crit / amplifier / boost, pre-overheal-cap) as `healAmount`
    // context. Passing the attempted rather than the applied amount lets
    // listeners like Twin Pulse react even when the target was already at
    // max HP (the heal is fully clamped and `amount` becomes 0), so the
    // 40%-to-allies reaction still fires. For a self-heal the target is
    // the dispatch's original target (e.g. the enemy) when one is
    // supplied, so a damage effect in a `healthHealed` listener (e.g.
    // Sanguine Wrath) hits the right entity instead of the caster.
    triggerEffects(
      'healthHealed',
      source,
      healthHealedTarget,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        healAmount: amount,
        rawHeal: preMutationAmount,
      },
      `${parentPath}.heal`,
    );
    if (didCrit) {
      triggerEffects(
        'critHeal',
        source,
        target,
        combatState,
        parentBuffs,
        activeTechnique,
        {
          healAmount: preMutationAmount,
        },
        `${parentPath}.heal`,
      );
    }
  }

  if (originalHp < targetMaxhp && source.stats.hp === targetMaxhp) {
    triggerEffects(
      'fullHeal',
      source,
      healthHealedTarget,
      combatState,
      parentBuffs,
      activeTechnique,
      undefined,
      `${parentPath}.heal`,
    );
  }
  if (originalHp === targetMaxhp && source.stats.hp === targetMaxhp) {
    // Route the trigger's target through `healthHealedTarget` for the same
    // reason as the `healthHealed` block above: a self-heal overheal whose
    // `target` is the overhealer would otherwise let a damage reaction (e.g.
    // Sanguine Wrath) hit the overhealer instead of the enemy. Party heals
    // pass through unchanged because `healthHealedTarget` falls back to
    // `target` when `source !== target`.
    triggerEffects(
      'overHeal',
      source,
      healthHealedTarget,
      combatState,
      parentBuffs,
      activeTechnique,
      undefined,
      `${parentPath}.heal`,
    );
  }
};
