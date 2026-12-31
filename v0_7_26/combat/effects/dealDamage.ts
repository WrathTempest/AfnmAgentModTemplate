import { roundDamageUp } from '../../util/roundDamageUp';
import { calculateTechniqueCrit } from '../critBonuses';
import { mitigationStageIncoming, observeAssessmentDamage } from '../assessmentObserver';
import {
  Buff,
  CombatEntity,
  TechniqueElement,
  Technique,
  CombatStatistic,
  elementToName,
} from '../../types';
import { DamageType } from '../../types/DamageType';
import { formatNumber } from '../../util/formatNumber';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { VariableScope, readVar } from '../../util/variableScope';
import { CurrentCombatState } from '../../types/combat';
import {
  createLog,
  formatCritIndicator,
  getNextMessageId,
  messageDuration,
  getOrCreateEffectTracking,
  calculateEffectiveBarrierDR,
} from '../utils';
import { endureDefeat } from './endureDefeat';
import { triggerEffects, type DamageChain } from './triggerEffects';
import { attemptPhaseTransition } from './phaseTransition';
import { applyDamageInterceptors } from './applyDamageInterceptors';
import { applyGuardianInterception } from './applyGuardianInterception';
import { applyTechniqueAmplifiers } from './applyTechniqueAmplifiers';
import { applyDamageReductionDetailed } from './damageCalculations';
import { resolveBarrierHit } from './resolveBarrierHit';
import { buildDamageLogEntries, DamageStage } from './buildDamageLog';
import { applyTechniqueBoosts, TechniqueBoostStage } from '../../util/applyTechniqueBoosts';
import { tr, trConcat, trTag } from '../../util/translation';
import { mutateCombatResources } from '../../util/mutateCombatEntity';
import { getBuffIndexes } from '../../util/buffIndexes';
import { modHooksRegistry } from '../../mod/modHooks';
import { getTechniqueTypes } from '../../util/techniqueTypes';

export const dealDamage = (
  power: number,
  variables: VariableScope,
  source: CombatEntity,
  target: CombatEntity,
  animations: string[],
  effectName: string | undefined,
  effectIcon: string | undefined,
  effectBackground: string | undefined,
  combatState: CurrentCombatState,
  damageType: DamageType | undefined,
  techniqueElementTypes: TechniqueElement[],
  parentBuffs: string[],
  activeTechnique: Technique | undefined,
  parentPath?: string,
  scalesOffPower: boolean = true,
  activeBuff?: Buff,
  scalesCrit: boolean = scalesOffPower,
  applyAmplifiers: boolean = true,
  damageChain?: DamageChain,
) => {
  if (power <= 0) {
    return;
  }

  const path = `${parentPath ?? 'combat'}.damage`;
  const boostSource = activeBuff ?? activeTechnique;
  // Track damage on the source entity when damaging an opponent (not self/allies)
  const isDamagingOpponent = source !== target;
  const tracking =
    effectName && isDamagingOpponent
      ? getOrCreateEffectTracking(
          effectName,
          source,
          effectIcon ?? '',
          effectBackground ?? 'darkgrey',
        )
      : undefined;
  // Track damage taken on the target entity
  const targetTracking =
    effectName && isDamagingOpponent
      ? getOrCreateEffectTracking(
          effectName,
          target,
          effectIcon ?? '',
          effectBackground ?? 'darkgrey',
        )
      : undefined;
  const targetVariables = getVariablesFromEntity(target, source);

  // Not barrierBefore / tempHealthBefore below: those are pipeline stage values.
  const originalBarrier = target.stats.barrier;
  const originalTemphp = target.stats.temphp;

  // Crit eligibility is independent from power scaling. Stored damage can opt
  // into crit without reapplying boosts that already affected the original hit.
  let critCount = 0;
  let didCrit = false;
  const preCritPower = power;
  let preDamageBoostPower = power;
  let damageBoostApplied = 0;
  let critMultiplier = 1;
  let techniqueBoostStages: TechniqueBoostStage[] = [];
  if (scalesCrit) {
    const {
      multiplier,
      critCount: count,
      didCrit: crit,
    } = calculateTechniqueCrit(source, variables, 'damage', activeTechnique, activeBuff);
    critCount = count;
    didCrit = crit;
    critMultiplier = multiplier;
    power *= multiplier;
  }

  if (applyAmplifiers) {
    // Apply technique amplifiers (e.g., Mirrored buff)
    const { modifiedAmount: amplifiedPower } = applyTechniqueAmplifiers(
      power,
      source,
      target,
      'damage',
      combatState,
      parentBuffs,
      activeTechnique,
      path,
      scalesOffPower,
      techniqueElementTypes,
    );
    power = amplifiedPower;
  }

  if (scalesOffPower) {
    // Apply damage boost (percentage multiplier) - only for non-true damage
    preDamageBoostPower = power;
    const damageBoost = readVar(variables, 'damageBoost') ?? 0;
    if (damageType !== 'true' && damageBoost) {
      power *= 1 + damageBoost / 100;
    }
    damageBoostApplied = damageType !== 'true' && damageBoost ? damageBoost : 0;

    // Apply technique boosts (droplet / opener / finisher) as their own stages.
    const boostResult = applyTechniqueBoosts(power, boostSource, variables, roundDamageUp);
    power = boostResult.amount;
    techniqueBoostStages = boostResult.stages;
  }

  let damage = Math.max(1, roundDamageUp(power));
  if (damage < 0) {
    damage = 0;
  }

  let sourceBuff = getBuffIndexes(source).setupPercent[0];
  let targetBuff = getBuffIndexes(target).setupPercent[0];

  if (sourceBuff?.setupPercent !== undefined) {
    const preSetup = roundDamageUp(damage);
    damage = roundDamageUp(damage * sourceBuff.setupPercent);
    if (preSetup !== damage) {
      createLog({
        combatState,
        entity: source,
        path,
        message: tr(`Setup Modifier ({name}): {percent}% adjusted damage from {from} to {to}`, {
          name: trTag('itm', sourceBuff.displayName ?? sourceBuff.name),
          percent: `<num>${Math.round(sourceBuff.setupPercent * 100)}</num>`,
          from: `<num>${formatNumber(preSetup)}</num>`,
          to: `<num>${formatNumber(damage)}</num>`,
        }),
      });
    }
  }

  const assessmentRawDamage = Math.max(0, damage);
  const weaknessMultiplier = Math.max(0.1, 1 - (readVar(variables, 'weakness') ?? 0) / 100);
  const assessmentWeaknessReduction = Math.max(
    0,
    assessmentRawDamage / weaknessMultiplier - assessmentRawDamage,
  );
  if (targetBuff?.setupPercent !== undefined) {
    const preSetup = roundDamageUp(damage);
    damage = roundDamageUp(damage * targetBuff.setupPercent);
    if (preSetup !== damage) {
      createLog({
        combatState,
        entity: source,
        path,
        message: tr(`Setup Modifier ({name}): {percent}% adjusted damage from {from} to {to}`, {
          name: trTag('itm', targetBuff.displayName ?? targetBuff.name),
          percent: `<num>${Math.round(targetBuff.setupPercent * 100)}</num>`,
          from: `<num>${formatNumber(preSetup)}</num>`,
          to: `<num>${formatNumber(damage)}</num>`,
        }),
      });
    }
  }
  const damageAfterTargetSetup = damage;

  let elementResistanceStage: DamageStage | undefined;

  // Apply the average resistance multiplier across the technique's schools.
  // A hybrid technique's damage is shared evenly between its declared schools,
  // so each school's resistance affects its portion of the hit.
  if (techniqueElementTypes.length > 0) {
    const resistances = techniqueElementTypes.map((elementType) => {
      const resistanceStat = `${elementType}Resistance` as CombatStatistic;
      const resistance = readVar(targetVariables, resistanceStat) ?? 0;
      return {
        resistance: Math.min(resistance, 90),
        name: tr(elementToName[elementType], {}, 'element'),
      };
    });
    const effectiveResistance =
      resistances.reduce((total, entry) => total + entry.resistance, 0) / resistances.length;

    // Positive resistance reduces damage (capped per school at 90%); negative
    // resistance amplifies it. Skip the stage when the schools average to zero.
    if (effectiveResistance !== 0) {
      const resistanceMultiplier = (100 - effectiveResistance) / 100;
      const damageBeforeResistance = roundDamageUp(damage);
      damage = roundDamageUp(damage * resistanceMultiplier);
      elementResistanceStage = {
        type: 'elementResistance',
        damageAtBefore: damageBeforeResistance,
        damageAt: damage,
        resistance: effectiveResistance,
        resistanceType: trConcat(
          resistances.map(({ name }) => name),
          ' / ',
        ),
      };
    }
  }

  // 1. Party damage distribution (split damage across alive party members first)
  const hasAlivePartyMembers =
    target.party && target.party.some((p) => p.stats.hp > 0) && isDamagingOpponent;

  if (hasAlivePartyMembers) {
    // Get all alive members (root + alive party members)
    const alivePartyMembers = target.party?.filter((p) => p.stats.hp > 0) ?? [];
    const totalMembers = 1 + alivePartyMembers.length; // root + party members
    const damagePerMember = roundDamageUp(damage / totalMembers);

    // Recursively call dealDamage for each PARTY member with their share
    // (not the root - root gets handled in normal flow below)
    for (const partyMember of alivePartyMembers) {
      dealDamage(
        damagePerMember,
        variables,
        source,
        partyMember,
        animations,
        effectName,
        effectIcon,
        effectBackground,
        combatState,
        damageType,
        techniqueElementTypes,
        parentBuffs,
        activeTechnique,
        path,
        false, // crit/boost already applied above
        activeBuff,
        false,
        false, // amplifiers already applied before splitting the hit
      );
    }

    // Update damage to be the root entity's share, then continue with normal flow
    damage = damagePerMember;
  }

  // 1.5. Pre-guardian interceptors. These run before guardians/puppets and every
  // other mitigation so a full-negation effect (e.g. the challenge Grace Period)
  // zeroes the hit before puppets waste their HP absorbing it.
  const damageBeforePreGuardianInterceptors = damage;
  if (damage > 0 && damageType !== 'true') {
    const interceptorResult = applyDamageInterceptors(
      damage,
      target,
      source,
      combatState,
      parentBuffs,
      targetVariables,
      path,
      'beforeGuardian',
      damageType,
      techniqueElementTypes,
    );
    damage = interceptorResult.modifiedDamage;
  }
  const damageAfterPreGuardianInterceptors = damage;

  // 2. Guardian interception (guardians absorb a % of their owner's share on their own HP)
  // Process 'all'-mode guardians here at the pre-barrier location.
  // 'healthOnly'-mode guardians are skipped and processed later, after temp health.
  const damageBeforeGuardians = damage;
  if (damage > 0 && damageType !== 'true') {
    const guardianResult = applyGuardianInterception(
      damage,
      target,
      source,
      combatState,
      parentBuffs,
      path,
      targetVariables,
      'all',
    );
    damage = guardianResult.modifiedDamage;
  }
  const damageAfterGuardians = damage;

  // 3. Apply damage interceptors from target's buffs
  if (damage > 0 && damageType !== 'true') {
    const interceptorResult = applyDamageInterceptors(
      damage,
      target,
      source,
      combatState,
      parentBuffs,
      targetVariables,
      path,
      'preBarrier',
      damageType,
      techniqueElementTypes,
    );
    damage = interceptorResult.modifiedDamage;
  }
  const damageAfterPreBarrierInterceptors = damage;

  // 4. Apply barrier (bleed + mitigation)
  const { damageAfterBarrier, barrierAbsorption, barrierCost, bleedDamage, availableBarrier } =
    resolveBarrierHit(
      damage,
      damageType,
      target,
      source,
      targetVariables,
      combatState,
      parentBuffs,
      activeTechnique,
      path,
      critCount,
      '#672dbd',
      true,
    );
  damage = damageAfterBarrier;

  // 5. Apply after barrier interceptors
  if (damage > 0 && damageType !== 'true') {
    const interceptorResult = applyDamageInterceptors(
      damage,
      target,
      source,
      combatState,
      parentBuffs,
      targetVariables.child({ barrierAtHitStart: originalBarrier }),
      path,
      'postBarrier',
      damageType,
      techniqueElementTypes,
    );
    damage = interceptorResult.modifiedDamage;
  }
  const damageAfterPostBarrierInterceptors = damage;

  // 6. Apply damage reduction (defense, DR, etc.)
  const defenseResult = applyDamageReductionDetailed(
    damageAfterPostBarrierInterceptors,
    damageType,
    target,
    targetVariables,
  );
  damage = defenseResult.finalDamage;

  // 7. Apply mod hooks for damage modification
  const damageBeforeModHooks = damage;
  const modHooks = modHooksRegistry.getHooks();
  if (modHooks.onCalculateDamage.length > 0) {
    for (const interceptor of modHooks.onCalculateDamage) {
      damage = interceptor(source, target, damage, damageType, combatState.gameFlags);
    }
    damage = Math.max(0, roundDamageUp(damage));
  }

  if (damage < 0) {
    damage = 0;
  }
  const damageAfterModHooks = damage;

  const damageBeforePostReductionInterceptors = damage;
  if (damage > 0 && damageType !== 'true') {
    damage = applyDamageInterceptors(
      damage,
      target,
      source,
      combatState,
      parentBuffs,
      targetVariables,
      path,
      'postReduction',
      damageType,
      techniqueElementTypes,
    ).modifiedDamage;
  }
  const damageAfterPostReductionInterceptors = damage;

  // Absorb damage into temporary health before real HP
  let tempHealthBefore = 0;
  let tempHealthAbsorption = 0;
  if (damage > 0 && target.stats.temphp > 0 && damageType !== 'true' && damageType !== 'corrupt') {
    const tempBefore = target.stats.temphp;
    const tempAbsorption = Math.min(tempBefore, damage);
    tempHealthBefore = tempBefore;
    tempHealthAbsorption = tempAbsorption;
    mutateCombatResources(target, (stats) => {
      stats.temphp -= tempAbsorption;
    });
    damage -= tempAbsorption;

    target.messages.push({
      id: getNextMessageId(),
      text: tr('-{amount} (temp)', { amount: formatNumber(tempAbsorption) }),
      bindPoint: 'hp',
      resource: 'temphp',
      amount: -tempAbsorption,
      color: '#DAA520',
      lifetime: messageDuration,
    });

    triggerEffects(
      'tempHealthAbsorbed',
      target,
      source,
      combatState,
      parentBuffs,
      activeTechnique,
      { absorbed: tempAbsorption },
      path,
    );

    if (target.stats.temphp <= 0) {
      triggerEffects(
        'tempHealthDepleted',
        target,
        source,
        combatState,
        parentBuffs,
        activeTechnique,
        undefined,
        path,
      );
    } else {
      triggerEffects(
        'tempHealthBlocked',
        target,
        source,
        combatState,
        parentBuffs,
        activeTechnique,
        undefined,
        path,
      );
    }
  }

  // 8.5. HealthOnly guardian interception.
  // Guardians with `target: 'healthOnly'` were skipped at the pre-barrier location
  // and instead intercept here, absorbing a percent of the damage that would
  // actually reach HP after all other reductions (including temp health) are applied.
  const damageBeforeHealthOnlyGuardians = damage;
  if (damage > 0 && damageType !== 'true') {
    const guardianResult = applyGuardianInterception(
      damage,
      target,
      source,
      combatState,
      parentBuffs,
      path,
      targetVariables,
      'healthOnly',
      'guardianHealthOnly',
    );
    damage = guardianResult.modifiedDamage;
  }
  const damageAfterHealthOnlyGuardians = damage;

  const damageBeforeHealthInterceptors = damage;
  if (damage > 0 && damageType !== 'true') {
    damage = applyDamageInterceptors(
      damage, target, source, combatState, parentBuffs, targetVariables,
      path, 'preHealth', damageType, techniqueElementTypes,
    ).modifiedDamage;
  }
  const damageAfterHealthInterceptors = damage;

  const hpBefore = target.stats.hp;
  mutateCombatResources(target, (stats) => {
    stats.hp -= damage;
  });

  observeAssessmentDamage(
    combatState,
    target,
    {
      raw: assessmentRawDamage,
      health: Math.min(Math.max(0, hpBefore), Math.max(0, damage)),
      barrier: barrierAbsorption,
      temporaryHealth: tempHealthAbsorption,
      layerIncoming: {
        weakness: assessmentRawDamage + assessmentWeaknessReduction,
        defense: defenseResult.stages
          .filter((stage) => stage.type === 'defense')
          .reduce((sum, stage) => sum + stage.damageAtBefore, 0),
        protection: defenseResult.stages
          .filter((stage) => stage.type === 'protection')
          .reduce((sum, stage) => sum + stage.damageAtBefore, 0),
        damageReduction:
          mitigationStageIncoming(
            [assessmentRawDamage, damageAfterTargetSetup],
            [damageAfterTargetSetup, damageBeforePreGuardianInterceptors],
            [damageBeforeModHooks, damageAfterModHooks],
          ) +
          defenseResult.stages
            .filter((stage) => stage.type === 'dr')
            .reduce((sum, stage) => sum + stage.damageAtBefore, 0),
        interceptors: mitigationStageIncoming(
          [damageBeforePreGuardianInterceptors, damageAfterPreGuardianInterceptors],
          [damageAfterGuardians, damageAfterPreBarrierInterceptors],
          [damageAfterBarrier, damageAfterPostBarrierInterceptors],
          [damageBeforeHealthInterceptors, damageAfterHealthInterceptors],
        ),
        guardians: mitigationStageIncoming(
          [damageBeforeGuardians, damageAfterGuardians],
          [damageBeforeHealthOnlyGuardians, damageAfterHealthOnlyGuardians],
        ),
        barrierAbsorbed: damageType !== 'true' ? Math.max(0, damageAfterPreBarrierInterceptors) : 0,
        temporaryHealthAbsorbed:
          damageType !== 'true' && damageType !== 'corrupt' ? Math.max(0, damageAfterModHooks) : 0,
        healing: Math.max(0, damage),
      },
      mitigation: {
        weakness: assessmentWeaknessReduction,
        defense: defenseResult.stages
          .filter((stage) => stage.type === 'defense')
          .reduce((sum, stage) => sum + Math.max(0, stage.damageAtBefore - stage.damageAt), 0),
        protection: defenseResult.stages
          .filter((stage) => stage.type === 'protection')
          .reduce((sum, stage) => sum + Math.max(0, stage.damageAtBefore - stage.damageAt), 0),
        damageReduction:
          Math.max(0, assessmentRawDamage - damageAfterTargetSetup) +
          Math.max(0, damageAfterTargetSetup - damageBeforePreGuardianInterceptors) +
          defenseResult.stages
            .filter((stage) => stage.type === 'dr')
            .reduce((sum, stage) => sum + Math.max(0, stage.damageAtBefore - stage.damageAt), 0) +
          Math.max(0, damageBeforeModHooks - damageAfterModHooks),
        interceptors:
          Math.max(0, damageBeforePreGuardianInterceptors - damageAfterPreGuardianInterceptors) +
          Math.max(0, damageAfterGuardians - damageAfterPreBarrierInterceptors) +
          Math.max(0, damageAfterBarrier - damageAfterPostBarrierInterceptors) +
          Math.max(0, damageBeforeHealthInterceptors - damageAfterHealthInterceptors),
        guardians:
          Math.max(0, damageBeforeGuardians - damageAfterGuardians) +
          Math.max(0, damageBeforeHealthOnlyGuardians - damageAfterHealthOnlyGuardians),
      },
      type: damageType,
    },
    source,
  );

  // Check for phase transition immediately when entity HP reaches 0
  if (target.stats.hp <= 0) {
    attemptPhaseTransition(target, combatState, path);
  }

  if (tracking) {
    tracking.damage += barrierAbsorption + tempHealthAbsorption + damage;
    // Only count damage that actually reached HP after barrier / temp HP absorption.
    tracking.damageToHealth += damage;
  }

  // Track damage taken on the target
  if (targetTracking) {
    targetTracking.damageTaken += barrierAbsorption + tempHealthAbsorption + damage;
    // Damage prevented from reaching the target by damage interceptors
    // (pre/post barrier) and guardian interception. Computed by summing the
    // deltas across the mitigation stages; barrier and temp health absorption
    // are intentionally excluded since they're already counted via damageTaken.
    targetTracking.intercepted +=
      damageBeforePreGuardianInterceptors -
      damageAfterPreGuardianInterceptors +
      damageBeforeGuardians -
      damageAfterGuardians +
      damageAfterGuardians -
      damageAfterPreBarrierInterceptors +
      damageAfterBarrier -
      damageAfterPostBarrierInterceptors +
      damageBeforePostReductionInterceptors -
      damageAfterPostReductionInterceptors +
      damageBeforeHealthOnlyGuardians -
      damageAfterHealthOnlyGuardians +
      damageBeforeHealthInterceptors - damageAfterHealthInterceptors;
  }

  const lifeSteal = readVar(variables, 'lifesteal') ?? 0;
  let lifeStealAmount = 0;
  if (lifeSteal !== 0) {
    lifeStealAmount = Math.floor((damage * lifeSteal) / 100);
    mutateCombatResources(source, (stats) => {
      const previousHp = stats.hp;
      stats.hp = Math.min(previousHp + lifeStealAmount, stats.maxhp);
      lifeStealAmount = stats.hp - previousHp;
    });

    if (lifeStealAmount < 0) {
      source.messages.push({
        id: getNextMessageId(),
        text: formatNumber(lifeStealAmount),
        bindPoint: 'hp',
        resource: 'hp',
        amount: lifeStealAmount,
        color: '#b52a1b',
        lifetime: messageDuration,
      });
    } else if (lifeStealAmount > 0) {
      source.messages.push({
        id: getNextMessageId(),
        text: tr('+{lifeStealAmount}', { lifeStealAmount: formatNumber(lifeStealAmount) }),
        bindPoint: 'hp',
        resource: 'hp',
        amount: lifeStealAmount,
        color: '#1bb544',
        lifetime: messageDuration,
      });
      source.animations.push('heal');
    }
  }

  if (damage > 0) {
    // Calculate damage percentage for screenshake
    const damagePercent = (damage / target.stats.maxhp) * 100;
    let screenshakeIntensity: 'light' | 'medium' | 'heavy' | 'critical';

    if (damagePercent >= 50) {
      screenshakeIntensity = 'heavy';
    } else if (damagePercent >= 25) {
      screenshakeIntensity = 'medium';
    } else {
      screenshakeIntensity = 'light';
    }

    // Critical hits get upgraded intensity
    if (didCrit) {
      screenshakeIntensity =
        screenshakeIntensity === 'heavy'
          ? 'critical'
          : screenshakeIntensity === 'medium'
            ? 'heavy'
            : 'medium';
    }

    target.messages.push({
      id: getNextMessageId(),
      text: tr('-{damage}{critCount}', {
        damage: formatNumber(damage),
        critCount: formatCritIndicator(critCount),
      }),
      bindPoint: 'hp',
      resource: 'hp',
      amount: -damage,
      critCount,
      color: '#b52a1b',
      lifetime: messageDuration,
      screenshake: {
        intensity: screenshakeIntensity,
        damagePercent: damagePercent,
      },
    });
  }

  // Add attack animation with element information
  if (techniqueElementTypes.length > 0) {
    const primaryElement = techniqueElementTypes[0];
    animations.push(`attack_${primaryElement}`);
  } else {
    animations.push('attack');
  }
  target.animations.push('hurt');

  // === Sequential damage breakdown ===
  const damageStages: DamageStage[] = [];

  if (hasAlivePartyMembers) {
    damageStages.push({ type: 'baseDamage', damageAt: preCritPower });
  } else {
    damageStages.push({ type: 'incoming', damageAt: preCritPower, damageType });
  }

  if (didCrit) {
    damageStages.push({
      type: 'crit',
      damageAtBefore: preCritPower,
      damageAt: preCritPower * critMultiplier,
      multiplier: critMultiplier,
      critCount,
    });
  }

  if (damageBoostApplied > 0) {
    damageStages.push({
      type: 'damageBoost',
      damageAtBefore: preDamageBoostPower,
      damageAt: preDamageBoostPower * (1 + damageBoostApplied / 100),
      percent: damageBoostApplied,
    });
  }

  for (const bs of techniqueBoostStages) {
    damageStages.push({
      type: 'techniqueBoost',
      kind: bs.kind,
      damageAtBefore: bs.before,
      damageAt: bs.after,
      percent: bs.percent,
    });
  }

  if (elementResistanceStage) {
    damageStages.push(elementResistanceStage);
  }

  if (hasAlivePartyMembers) {
    damageStages.push({
      type: 'incoming',
      damageAt: damageBeforePreGuardianInterceptors,
      damageType,
    });
  }

  damageStages.push({
    type: 'interceptorPre',
    damageAtBefore: damageBeforePreGuardianInterceptors,
    damageAt: damageAfterPreGuardianInterceptors,
  });
  damageStages.push({
    type: 'guardian',
    damageAtBefore: damageBeforeGuardians,
    damageAt: damageAfterGuardians,
  });
  damageStages.push({
    type: 'interceptorPre',
    damageAtBefore: damageAfterGuardians,
    damageAt: damageAfterPreBarrierInterceptors,
  });
  damageStages.push({
    type: 'barrier',
    damageAtBefore: damageAfterPreBarrierInterceptors,
    damageAt: damageAfterBarrier,
    absorption: barrierAbsorption,
    cost: barrierCost,
    bleedDamage,
    barrierBefore: availableBarrier,
    mitigationPercent: calculateEffectiveBarrierDR(
      readVar(targetVariables, 'barrierMitigation') ?? 0,
      readVar(targetVariables, 'barrierDR') ?? 0,
    ),
  });
  damageStages.push({
    type: 'interceptorPost',
    damageAtBefore: damageAfterBarrier,
    damageAt: damageAfterPostBarrierInterceptors,
  });

  for (const s of defenseResult.stages) {
    damageStages.push(s);
  }

  damageStages.push({
    type: 'interceptorPost',
    damageAtBefore: damageBeforePostReductionInterceptors,
    damageAt: damageAfterPostReductionInterceptors,
  });

  damageStages.push({
    type: 'temporaryHealth',
    damageAtBefore: damageBeforeHealthOnlyGuardians + tempHealthAbsorption,
    damageAt: damageBeforeHealthOnlyGuardians,
    absorption: tempHealthAbsorption,
    tempBefore: tempHealthBefore,
  });

  damageStages.push({
    type: 'guardian',
    damageAtBefore: damageBeforeHealthOnlyGuardians,
    damageAt: damageAfterHealthOnlyGuardians,
  });

  damageStages.push({
    type: 'interceptorPost',
    damageAtBefore: damageBeforeHealthInterceptors,
    damageAt: damageAfterHealthInterceptors,
  });

  damageStages.push({
    type: 'final',
    damageAt: damage,
    resolvedHit: damage + barrierAbsorption + tempHealthAbsorption,
    hpBefore,
    hpAfter: target.stats.hp,
    maxhp: readVar(targetVariables, 'maxhp') ?? target.stats.maxhp,
    maxbarrier: readVar(targetVariables, 'maxbarrier') ?? target.stats.maxbarrier ?? 0,
    // Include any barrier gained by later triggers during this hit.
    barrierBefore: target.stats.barrier + barrierCost,
    barrierCost,
    tempHealthBefore,
    tempHealthAfter: target.stats.temphp,
    entityType: target.entityType ?? 'Enemy',
  });

  buildDamageLogEntries({
    combatState,
    entity: source,
    path,
    stages: damageStages,
    activeTechnique,
    effectName,
    label: tr('Incoming'),
  });

  // 9. Life steal
  if (lifeStealAmount > 0) {
    createLog({
      combatState,
      entity: source,
      path,
      message: tr(`Life Steal: {amount}`, { amount: formatNumber(lifeStealAmount) }),
      effects: { source: activeTechnique?.name ?? effectName ?? '', healing: lifeStealAmount },
    });
  }

  if (target.stats.hp < 0) {
    endureDefeat(target, source, combatState, path);
  }

  const damageDealt = barrierAbsorption + tempHealthAbsorption + damage;
  if (damageDealt > 0) {
    triggerEffects(
      'damageDealt',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        damage: damageDealt,
        didCrit: didCrit ? 1 : 0,
        isArtefact: activeBuff ? 0 : (readVar(variables, 'isArtefact') ?? 0),
      },
      path,
    );
  }

  if (didCrit) {
    triggerEffects(
      'critDamage',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        damage: damage,
        critCount: critCount,
      },
      path,
      undefined,
      damageChain,
    );
  }

  if (barrierCost > 0) {
    triggerEffects(
      'takeBarrierDamage',
      target,
      source,
      combatState,
      parentBuffs,
      activeTechnique,
      { damage: barrierCost, barrierLost: barrierCost },
      path,
    );
  }

  if (damage > 0) {
    triggerEffects(
      `takeDamage`,
      target,
      source,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        original_hp: hpBefore,
        original_barrier: originalBarrier,
        original_temphp: originalTemphp,
        damage: damage,
        // Full offensive damage entering the target's mitigation pipeline, before
        // guardians / interceptors / barrier / defense reduce it. Marks track this.
        incomingDamage: damageBeforeGuardians,
      },
      path,
    );

    // Also fire the typed `takeDamage-${damageType}` trigger so buffs that
    // listen for a specific damage type (e.g. Life Saving Talisman's
    // `takeDamage-normal`, Bleeding Mark's `takeDamage-true`, Goldmarrow
    // Charm's `takeDamage-corrupt`) react to enemy hits, not just self-damage.
    // `damageSelf.ts` already fires these for the self-damage path; without
    // this, opponent attacks never trigger those listeners and the buffs
    // effectively don't exist for incoming damage.
    if (damageType) {
      triggerEffects(
        `takeDamage-${damageType}`,
        target,
        source,
        combatState,
        parentBuffs,
        activeTechnique,
        {
          original_hp: hpBefore,
          original_barrier: originalBarrier,
          original_temphp: originalTemphp,
          damage: damage,
          incomingDamage: damageBeforeGuardians,
        },
        path,
      );
    } else {
      triggerEffects(
        `takeDamage-normal`,
        target,
        source,
        combatState,
        parentBuffs,
        activeTechnique,
        {
          original_hp: hpBefore,
          original_barrier: originalBarrier,
          original_temphp: originalTemphp,
          damage: damage,
          incomingDamage: damageBeforeGuardians,
        },
        path,
      );
    }

    triggerEffects(
      `takeEnemyDamage`,
      target,
      source,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        damage: damage,
      },
      path,
    );

    triggerEffects(
      'damageHp',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        damage: damage,
      },
      path,
    );

    // Fire damageHp-${type} once per school so listeners on hybrid
    // techniques' secondary schools still react (#9912).
    const damageHpTypes = getTechniqueTypes(activeTechnique ?? activeBuff ?? {});
    if (damageHpTypes.length > 0) {
      for (const t of damageHpTypes) {
        triggerEffects(
          `damageHp-${t}`,
          source,
          target,
          combatState,
          parentBuffs,
          activeTechnique,
          {
            damage: damage,
          },
          path,
        );
      }
    } else {
      triggerEffects(
        `damageHp-normal`,
        source,
        target,
        combatState,
        parentBuffs,
        activeTechnique,
        {
          damage: damage,
        },
        path,
      );
    }
  }

  // Count a hit that breaks through a barrier once. HP-only listeners keep
  // receiving just the health portion above.
  if (damage + barrierAbsorption > 0) {
    for (const school of techniqueElementTypes) {
      triggerEffects(
        `damageHpOrBarrier-${school}`,
        source,
        target,
        combatState,
        parentBuffs,
        activeTechnique,
        { damage: damage + barrierAbsorption },
        path,
      );
    }
  }

  if (damage > 0) {
    // Resolve post-damage recovery checks after generic, typed, and damageHp
    // listeners have finished reacting to this hit.
    triggerEffects(
      'takeDamage-final',
      target,
      source,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        original_hp: hpBefore,
        original_barrier: originalBarrier,
        original_temphp: originalTemphp,
        damage,
        incomingDamage: damageBeforeGuardians,
      },
      path,
    );
  } else {
    triggerEffects(
      `blockDamage`,
      target,
      source,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        damage: damage,
      },
      path,
    );

    triggerEffects(
      'damageBlocked',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        damage: damage,
      },
      path,
    );
  }
};
