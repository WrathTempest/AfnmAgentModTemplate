import { roundDamageUp } from '../../util/roundDamageUp';
import { calculateOvercrit, getOvercritChainGrowth } from '../../util/crit';
import { mitigationStageIncoming, observeAssessmentDamage } from '../assessmentObserver';
import { Buff, CombatEntity, Technique } from '../../types';
import { DamageType } from '../../types/DamageType';
import { formatNumber } from '../../util/formatNumber';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { VariableScope, readVar } from '../../util/variableScope';
import { CurrentCombatState } from '../../types/combat';
import {
  getNextMessageId,
  messageDuration,
  getOrCreateEffectTracking,
  formatCritIndicator,
  calculateEffectiveBarrierDR,
} from '../utils';
import { endureDefeat } from './endureDefeat';
import { triggerEffects } from './triggerEffects';
import { attemptPhaseTransition } from './phaseTransition';
import { mutateCombatResources } from '../../util/mutateCombatEntity';
import { getBuffIndexes } from '../../util/buffIndexes';
import { applyDamageInterceptors } from './applyDamageInterceptors';
import { applyTechniqueAmplifiers } from './applyTechniqueAmplifiers';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { applyDamageReductionDetailed } from './damageCalculations';
import { resolveBarrierHit } from './resolveBarrierHit';
import { buildDamageLogEntries, DamageStage } from './buildDamageLog';
import { applyTechniqueBoosts, TechniqueBoostStage } from '../../util/applyTechniqueBoosts';
import type { Translatable } from '../../types/translatable';
import { tr } from '../../util/translation';

export const damageSelf = (
  power: number,
  variables: VariableScope,
  source: CombatEntity,
  target: CombatEntity,
  damageType: DamageType | undefined,
  combatState: CurrentCombatState,
  effectName: string | undefined,
  effectIcon: string | undefined,
  effectBackground: string | undefined,
  parentBuffs: string[],
  activeTechnique: Technique | undefined,
  // Entity to track damage on - only provided when self-damage comes from a debuff (buff applied by opponent)
  trackingEntity: CombatEntity | undefined,
  parentPath: string,
  activeBuff?: Buff,
) => {
  const path = `${parentPath}.damageSelf`;

  const hpBefore = source.stats.hp;
  const barrierBefore = source.stats.barrier;
  // Not tempHealthBefore below, which stays 0 unless something was absorbed.
  const temphpBefore = source.stats.temphp;

  const boostSource = activeBuff ?? activeTechnique;
  const entitySource = trackingEntity ?? source;
  // Shadow corruption is damage the buff holder takes from their own Shadow
  // buff. Even when an opponent applied the buff (and is retained as the
  // tracking entity), their outgoing damage amplifiers must not modify that
  // self-damage. Other opponent-applied damageSelf effects, such as bombs, can
  // still use the applier's amplifiers.
  const isShadowCorruptSelfDamage =
    damageType === 'corrupt' && activeBuff?.buffType === 'Shadow';
  // Track damage dealt on the opponent (trackingEntity) who created the debuff
  const tracking =
    effectName && trackingEntity
      ? getOrCreateEffectTracking(
          effectName,
          trackingEntity,
          effectIcon ?? '',
          effectBackground ?? 'darkgrey',
        )
      : undefined;
  // Track damage taken on the source (receiver of the damage) - for opponent debuffs
  const sourceTracking =
    effectName && trackingEntity
      ? getOrCreateEffectTracking(
          effectName,
          source,
          effectIcon ?? '',
          effectBackground ?? 'darkgrey',
        )
      : undefined;
  // Track damage taken on the source for self-inflicted damage (own techniques)
  const selfDamageTracking =
    effectName && !trackingEntity
      ? getOrCreateEffectTracking(
          effectName,
          source,
          effectIcon ?? '',
          effectBackground ?? 'darkgrey',
        )
      : undefined;
  source.stats = { ...source.stats };
  const sourceStats = getVariablesFromEntity(source, target);

  // Track original power before any modifications
  const originalPower = power;

  // Calculate crit for debuffs (when trackingEntity exists, the debuff came from opponent)
  let critCount = 0;
  let didCrit = false;
  let critMultiplier = 1;
  if (trackingEntity) {
    const {
      multiplier,
      critCount: count,
      didCrit: crit,
    } = calculateOvercrit(
      readVar(variables, 'critchance') ?? 0,
      readVar(variables, 'critmultiplier') ?? 0,
      readVar(variables, 'overcrit') ?? 0,
      readVar(variables, 'overcritCapBonus') ?? 0,
      getOvercritChainGrowth(trackingEntity),
    );
    power *= multiplier;
    critCount = count;
    didCrit = crit;
    critMultiplier = multiplier;
  }

  // Track power after crit calculation for logging (will be base power if no crit occurred)
  const powerAfterCrit = power;

  // Apply technique amplifiers ONLY when the damage is from a debuff applied
  // by an opponent (trackingEntity defined). This lets debuff-driven damage
  // like bombs, bleeds, and poisons benefit from the debuff caster's amplifier
  // buffs (e.g. Bloom Touched Spore's "double the next damage").
  // Self-damage from the source's own buffs/techniques (trackingEntity
  // undefined, e.g. Shadow Sickness, blood health sacrifice, Eternal
  // Immolation HP cost) must not amplify: those are self-inflicted costs, not
  // outgoing damage.
  const damageSchools = trackingEntity && boostSource ? getTechniqueTypes(boostSource) : undefined;
  if (trackingEntity !== undefined && !isShadowCorruptSelfDamage) {
    const { modifiedAmount: amplifiedPower } = applyTechniqueAmplifiers(
      power,
      trackingEntity,
      target,
      'damage',
      combatState,
      parentBuffs,
      activeTechnique,
      path,
      true,
      damageSchools ?? [],
    );
    power = amplifiedPower;
  }

  // Apply damage boost (percentage multiplier) - only for non-true damage from debuffs (trackingEntity)
  // Own buff self-damage (like shadow sickness) should not be amplified by player's offensive stats
  const preDamageBoostPower = power;
  const damageBoost = readVar(variables, 'damageBoost') ?? 0;
  if (trackingEntity && damageType !== 'true' && damageBoost) {
    power *= 1 + damageBoost / 100;
  }
  const damageBoostApplied =
    trackingEntity && damageType !== 'true' && damageBoost ? damageBoost : 0;

  // Apply technique boosts (droplet / opener / finisher). Skipped on true
  // damage so the immolation HP cost doesn't self-boost.
  let techniqueBoostStages: TechniqueBoostStage[] = [];
  if (damageType !== 'true') {
    const boostResult = applyTechniqueBoosts(power, boostSource, variables, roundDamageUp);
    power = boostResult.amount;
    techniqueBoostStages = boostResult.stages;
  }

  power = Math.max(0, roundDamageUp(power));

  let damage = power;

  // setupPercent is a "taken damage / inflicted effects" modifier from a buff
  // on the source (e.g. Isolated Space's setupPercent of 0 zeroes all taken
  // damage / inflicted effects). It applies to every damage source, not just
  // opponent debuffs, so self-buff self-damage (Shadow Sickness, etc.) is
  // also brought under the modifier. True damage still bypasses the modifier:
  // the Isolated Space tooltip contracts the carve-out as "except True Damage",
  // and a true-damage self-cost (e.g. Eternal Immolation HP cost, droplet
  // shortfall) still lands on the source even while IS is active.
  const assessmentRawDamage = Math.max(0, damage);
  const weaknessMultiplier = Math.max(0.1, 1 - (readVar(variables, 'weakness') ?? 0) / 100);
  const assessmentWeaknessReduction = Math.max(
    0,
    assessmentRawDamage / weaknessMultiplier - assessmentRawDamage,
  );
  const setupBuff = getBuffIndexes(source).setupPercent[0];
  if (setupBuff?.setupPercent !== undefined && damageType !== 'true') {
    damage = roundDamageUp(damage * setupBuff.setupPercent);
  }
  const damageAfterSetup = damage;

  // Pre-guardian interceptors. Runs before every other mitigation so a
  // full-negation effect (e.g. the challenge Grace Period) zeroes affliction
  // (debuff) damage applied by an opponent before anything else touches it.
  const damageBeforePreGuardianInterceptors = damage;
  if (damage > 0 && damageType !== 'true' && trackingEntity !== undefined) {
    const interceptorResult = applyDamageInterceptors(
      damage,
      source,
      target,
      combatState,
      parentBuffs,
      sourceStats,
      path,
      'beforeGuardian',
      damageType,
    );
    damage = interceptorResult.modifiedDamage;
  }
  const damageAfterPreGuardianInterceptors = damage;

  // Apply damage interceptors from target's buffs (only when self-damage was applied by an enemy, not by the entity itself)
  if (damage > 0 && damageType !== 'true' && trackingEntity !== undefined) {
    const interceptorResult = applyDamageInterceptors(
      damage,
      source,
      target,
      combatState,
      parentBuffs,
      sourceStats,
      path,
      'preBarrier',
      damageType,
    );
    damage = interceptorResult.modifiedDamage;
  }
  const damageAfterInterceptors = damage;

  // Apply barrier (bleed + mitigation)
  const { damageAfterBarrier, barrierAbsorption, barrierCost, bleedDamage, availableBarrier } =
    resolveBarrierHit(
      damage,
      damageType,
      source,
      target,
      sourceStats,
      combatState,
      parentBuffs,
      activeTechnique,
      path,
      critCount,
      trackingEntity !== undefined ? '#672dbd' : '#b52a1b',
      trackingEntity !== undefined,
    );
  damage = damageAfterBarrier;

  // Apply post-barrier interceptors (only when self-damage was applied by an enemy)
  if (damage > 0 && damageType !== 'true' && trackingEntity !== undefined) {
    const interceptorResult = applyDamageInterceptors(
      damage,
      source,
      target,
      combatState,
      parentBuffs,
      sourceStats,
      path,
      'postBarrier',
      damageType,
    );
    damage = interceptorResult.modifiedDamage;
  }
  const damageAfterPostBarrierInterceptors = damage;

  const defenseResult = applyDamageReductionDetailed(
    damage,
    damageType,
    source,
    sourceStats,
    trackingEntity !== undefined,
  );
  damage = defenseResult.finalDamage;

  const damageBeforePostReductionInterceptors = damage;
  if (damage > 0 && damageType !== 'true' && trackingEntity !== undefined) {
    damage = applyDamageInterceptors(
      damage,
      source,
      target,
      combatState,
      parentBuffs,
      sourceStats,
      path,
      'postReduction',
      damageType,
    ).modifiedDamage;
  }
  const damageAfterPostReductionInterceptors = damage;

  if (damage < 0) {
    damage = 0;
  }

  // Absorb damage into temporary health before real HP
  let tempHealthBefore = 0;
  let tempHealthAbsorption = 0;
  if (damage > 0 && source.stats.temphp > 0 && damageType !== 'true' && damageType !== 'corrupt') {
    tempHealthBefore = source.stats.temphp;
    tempHealthAbsorption = Math.min(tempHealthBefore, damage);
    mutateCombatResources(source, (stats) => {
      stats.temphp -= tempHealthAbsorption;
    });
    damage -= tempHealthAbsorption;

    source.messages.push({
      id: getNextMessageId(),
      text: tr('-{amount} (temp)', { amount: formatNumber(tempHealthAbsorption) }),
      bindPoint: 'hp',
      resource: 'temphp',
      amount: -tempHealthAbsorption,
      color: '#DAA520',
      lifetime: messageDuration,
    });

    triggerEffects(
      'tempHealthAbsorbed',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      { absorbed: tempHealthAbsorption },
      path,
    );

    if (source.stats.temphp <= 0) {
      triggerEffects(
        'tempHealthDepleted',
        source,
        target,
        combatState,
        parentBuffs,
        activeTechnique,
        undefined,
        path,
      );
    }
  }

  const damageBeforeHealthInterceptors = damage;
  if (damage > 0 && damageType !== 'true' && trackingEntity !== undefined) {
    damage = applyDamageInterceptors(
      damage, source, target, combatState, parentBuffs, sourceStats,
      path, 'preHealth', damageType,
    ).modifiedDamage;
  }
  const damageAfterHealthInterceptors = damage;
  mutateCombatResources(source, (stats) => {
    stats.hp -= damage;
  });

  observeAssessmentDamage(
    combatState,
    source,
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
          mitigationStageIncoming([assessmentRawDamage, damageAfterSetup]) +
          defenseResult.stages
            .filter((stage) => stage.type === 'dr')
            .reduce((sum, stage) => sum + stage.damageAtBefore, 0),
        interceptors: mitigationStageIncoming(
          [damageBeforePreGuardianInterceptors, damageAfterPreGuardianInterceptors],
          [damageAfterPreGuardianInterceptors, damageAfterInterceptors],
          [damageAfterBarrier, damageAfterPostBarrierInterceptors],
          [damageBeforeHealthInterceptors, damageAfterHealthInterceptors],
        ),
        guardians: 0,
        barrierAbsorbed: damageType !== 'true' ? Math.max(0, damageAfterInterceptors) : 0,
        temporaryHealthAbsorbed:
          damageType !== 'true' && damageType !== 'corrupt'
            ? Math.max(0, defenseResult.finalDamage)
            : 0,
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
          Math.max(0, assessmentRawDamage - damageAfterSetup) +
          defenseResult.stages
            .filter((stage) => stage.type === 'dr')
            .reduce((sum, stage) => sum + Math.max(0, stage.damageAtBefore - stage.damageAt), 0),
        interceptors:
          Math.max(0, damageBeforePreGuardianInterceptors - damageAfterPreGuardianInterceptors) +
          Math.max(0, damageAfterPreGuardianInterceptors - damageAfterInterceptors) +
          Math.max(0, damageAfterBarrier - damageAfterPostBarrierInterceptors) +
          Math.max(0, damageBeforeHealthInterceptors - damageAfterHealthInterceptors),
        guardians: 0,
      },
      type: damageType,
    },
    trackingEntity ?? source,
  );

  // Check for phase transition immediately when enemy HP reaches 0
  if (source.stats.hp <= 0) {
    attemptPhaseTransition(source, combatState, path);
  }

  // Track damage dealt on the opponent (who created the debuff)
  if (tracking) {
    tracking.damage += barrierAbsorption + tempHealthAbsorption + damage;
    // Only count damage that actually reached HP after barrier / temp HP absorption.
    tracking.damageToHealth += damage;
  }

  // Track damage taken on the source (who received the damage) - for opponent debuffs
  if (sourceTracking) {
    sourceTracking.damageTaken += barrierAbsorption + tempHealthAbsorption + damage;
    // Damage prevented from reaching the source by damage interceptors
    // (pre/post barrier). Barrier and temp health absorption are intentionally
    // excluded since they're already counted via damageTaken.
    sourceTracking.intercepted +=
      damageBeforePreGuardianInterceptors -
      damageAfterPreGuardianInterceptors +
      damageAfterPreGuardianInterceptors -
      damageAfterInterceptors +
      damageAfterBarrier -
      damageAfterPostBarrierInterceptors +
      damageBeforePostReductionInterceptors -
      damageAfterPostReductionInterceptors +
      damageBeforeHealthInterceptors - damageAfterHealthInterceptors;
  }

  // Track damage taken for self-inflicted damage (own techniques, not opponent debuffs)
  if (selfDamageTracking) {
    selfDamageTracking.damageTaken += barrierAbsorption + tempHealthAbsorption + damage;
    selfDamageTracking.selfDamageToHealth = (selfDamageTracking.selfDamageToHealth ?? 0) + damage;
    // Self-inflicted damage rarely involves interceptors (only the
    // trackingEntity !== undefined branch above applies them), but capture
    // it anyway so the column stays consistent across the two tracking paths.
    selfDamageTracking.intercepted +=
      damageBeforePreGuardianInterceptors -
      damageAfterPreGuardianInterceptors +
      damageAfterPreGuardianInterceptors -
      damageAfterInterceptors +
      damageAfterBarrier -
      damageAfterPostBarrierInterceptors +
      damageBeforePostReductionInterceptors -
      damageAfterPostReductionInterceptors +
      damageBeforeHealthInterceptors - damageAfterHealthInterceptors;
  }

  if (damage > 0) {
    // Calculate damage percentage for screenshake (only for crits from debuffs)
    let screenshake:
      { intensity: 'light' | 'medium' | 'heavy' | 'critical'; damagePercent: number } | undefined =
      undefined;
    if (didCrit) {
      const damagePercent = (damage / source.stats.maxhp) * 100;
      let screenshakeIntensity: 'light' | 'medium' | 'heavy' | 'critical';

      if (damagePercent >= 50) {
        screenshakeIntensity = 'heavy';
      } else if (damagePercent >= 25) {
        screenshakeIntensity = 'medium';
      } else {
        screenshakeIntensity = 'light';
      }

      // Critical hits get upgraded intensity
      screenshakeIntensity =
        screenshakeIntensity === 'heavy'
          ? 'critical'
          : screenshakeIntensity === 'medium'
            ? 'heavy'
            : 'medium';

      screenshake = {
        intensity: screenshakeIntensity,
        damagePercent: damagePercent,
      };
    }

    source.messages.push({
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
      screenshake,
    });

    // Hurt only plays for enemy-dealt damage; trackingEntity marks a debuff
    // applied by the opponent, while undefined means a self-inflicted cost.
    if (trackingEntity !== undefined) {
      source.animations.push('hurt');
    }
  }

  const damageLabel: Translatable = trackingEntity ? tr('Affliction') : tr('Self Damage');

  const damageStages: DamageStage[] = [];

  damageStages.push({ type: 'incoming', damageAt: originalPower, damageType });

  if (didCrit) {
    damageStages.push({
      type: 'crit',
      damageAtBefore: originalPower,
      damageAt: powerAfterCrit,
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

  if (trackingEntity !== undefined) {
    damageStages.push({
      type: 'interceptorPre',
      damageAtBefore: damageAfterSetup,
      damageAt: damageAfterPreGuardianInterceptors,
    });
    damageStages.push({
      type: 'interceptorPre',
      damageAtBefore: damageAfterPreGuardianInterceptors,
      damageAt: damageAfterInterceptors,
    });
  }

  damageStages.push({
    type: 'barrier',
    damageAtBefore: damageAfterInterceptors,
    damageAt: damageAfterBarrier,
    absorption: barrierAbsorption,
    cost: barrierCost,
    bleedDamage,
    barrierBefore: availableBarrier,
    mitigationPercent: calculateEffectiveBarrierDR(
      readVar(sourceStats, 'barrierMitigation') ?? 0,
      readVar(sourceStats, 'barrierDR') ?? 0,
    ),
  });

  if (trackingEntity !== undefined) {
    damageStages.push({
      type: 'interceptorPost',
      damageAtBefore: damageAfterBarrier,
      damageAt: damageAfterPostBarrierInterceptors,
    });
  }

  for (const s of defenseResult.stages) {
    damageStages.push(s);
  }

  if (trackingEntity !== undefined) {
    damageStages.push({
      type: 'interceptorPost',
      damageAtBefore: damageBeforePostReductionInterceptors,
      damageAt: damageAfterPostReductionInterceptors,
    });
  }

  damageStages.push({
    type: 'temporaryHealth',
    damageAtBefore: damageBeforeHealthInterceptors + tempHealthAbsorption,
    damageAt: damageBeforeHealthInterceptors,
    absorption: tempHealthAbsorption,
    tempBefore: tempHealthBefore,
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
    hpAfter: source.stats.hp,
    maxhp: readVar(sourceStats, 'maxhp') ?? source.stats.maxhp,
    maxbarrier: readVar(sourceStats, 'maxbarrier') ?? source.stats.maxbarrier ?? 0,
    barrierBefore: source.stats.barrier + barrierCost,
    barrierCost,
    tempHealthBefore,
    tempHealthAfter: source.stats.temphp,
    entityType: source.entityType ?? 'Player',
  });

  buildDamageLogEntries({
    combatState,
    entity: entitySource,
    path: path,
    stages: damageStages,
    activeTechnique,
    effectName,
    label: damageLabel,
  });

  if (source.stats.hp < 0) {
    endureDefeat(source, target, combatState, parentPath);
  }

  if (barrierCost > 0) {
    triggerEffects(
      'takeBarrierDamage',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      { damage: barrierCost, barrierLost: barrierCost },
      path,
    );
  }

  let damageTaken = 0;
  let damagePercent = 0;
  if (damage > 0) {
    const onePercentHp = (readVar(variables, 'maxhp') ?? 0) / 100;
    damageTaken = hpBefore - Math.max(source.stats.hp, 0);
    damagePercent = Math.min(damageTaken / onePercentHp, 100);

    triggerEffects(
      `takeDamage`,
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        original_hp: hpBefore,
        original_barrier: barrierBefore,
        original_temphp: temphpBefore,
        damage: damage,
        incomingDamage: damageAfterSetup,
        damagePercent,
        damageTaken,
      },
      path,
    );

    if (damageType) {
      triggerEffects(
        `takeDamage-${damageType}`,
        source,
        target,
        combatState,
        parentBuffs,
        activeTechnique,
        {
          original_hp: hpBefore,
          original_barrier: barrierBefore,
          original_temphp: temphpBefore,
          damage,
          incomingDamage: damageAfterSetup,
          damagePercent,
          damageTaken,
        },
        path,
      );
    } else {
      triggerEffects(
        `takeDamage-normal`,
        source,
        target,
        combatState,
        parentBuffs,
        activeTechnique,
        {
          original_hp: hpBefore,
          original_barrier: barrierBefore,
          original_temphp: temphpBefore,
          damage,
          incomingDamage: damageAfterSetup,
          damagePercent,
          damageTaken,
        },
        path,
      );
    }

    if (trackingEntity !== undefined) {
      // Fire damageHp with the buff applier as the source, not target. For
      // opponent-applied debuffs target === trackingEntity so this is
      // unchanged; for prophecy / lifeform-thread damageSelf target is the
      // entity whose hit triggered the mark (the player), not the LIFEFORM
      // applier, and we want the applier to take the credit. See issue #8440.
      const damageHpSource = trackingEntity;
      const damageHpTarget = source;
      triggerEffects(
        'damageHp',
        damageHpSource,
        damageHpTarget,
        combatState,
        parentBuffs,
        activeTechnique,
        {
          damage: damage,
        },
        path,
      );

      // Fall back to the executing buff's type when the call originated from a
      // buff-driven effect (e.g. a triggered proc or beforeTechniqueEffects
      // damage). Without this, damage dealt through `executeBuff` never carries
      // an activeTechnique, so triggers like `damageHp-fist` would only fire for
      // the technique's main hit and miss every follow-up.
      const damageHpType = activeTechnique?.type ?? activeBuff?.type;
      if (damageHpType) {
        triggerEffects(
          `damageHp-${damageHpType}`,
          damageHpSource,
          damageHpTarget,
          combatState,
          parentBuffs,
          activeTechnique,
          {
            damage: damage,
          },
          path,
        );
      } else {
        triggerEffects(
          `damageHp-normal`,
          damageHpSource,
          damageHpTarget,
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
  }

  if (trackingEntity && damage + barrierAbsorption > 0 && damageSchools) {
    for (const school of damageSchools) {
      triggerEffects(
        `damageHpOrBarrier-${school}`,
        trackingEntity,
        source,
        combatState,
        parentBuffs,
        activeTechnique,
        { damage: damage + barrierAbsorption },
        path,
      );
    }
  }

  if (damage > 0) {
    // Some recovery effects need to check HP after both the generic
    // takeDamage listeners and the damage-type listeners have resolved. This
    // also applies to self-inflicted damage, which has no damageHp trigger.
    triggerEffects(
      'takeDamage-final',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      {
        original_hp: hpBefore,
        original_barrier: barrierBefore,
        original_temphp: temphpBefore,
        damage,
        incomingDamage: damageAfterSetup,
        damagePercent,
        damageTaken,
      },
      path,
    );
    // Expose self-damage and its source after the damage reactions have resolved.
    triggerEffects(
      'takeSelfDamage',
      source,
      target,
      combatState,
      parentBuffs,
      activeTechnique,
      { damage, damageTaken, damagePercent },
      path,
      activeBuff,
    );
  } else {
    triggerEffects(
      `blockDamage`,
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
