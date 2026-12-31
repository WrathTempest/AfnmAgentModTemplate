import { Technique } from '../types/technique';
import { Buff, BuffEffect } from '../types/buff';

function isBuffOffensive(buff: Buff): boolean {
  const effects = [...(buff.beforeTechniqueEffects ?? []), ...(buff.afterTechniqueEffects ?? [])];
  for (const effect of effects) {
    if (effect.kind === 'damage') {
      return true;
    }
  }

  return false;
}

function isBuffDefensive(buff: Buff): boolean {
  const effects = [...(buff.beforeTechniqueEffects ?? []), ...(buff.afterTechniqueEffects ?? [])];
  for (const effect of effects) {
    if (
      effect.kind === 'heal' ||
      effect.kind === 'barrier' ||
      effect.kind === 'syncPartyHp'
    ) {
      return true;
    }
  }

  return false;
}

export function getBuffEffectsPriority(effects: BuffEffect[]): number {
  let hasDamage = false;
  let hasHeal = false;
  let hasBarrier = false;
  let hasBuffSelf = false;
  let hasBuffTarget = false;
  let hasMerge = false;
  let hasModifyBuffGroup = false;

  for (const effect of effects) {
    switch (effect.kind) {
      case 'damage':
        hasDamage = true;
        break;
      case 'damageSelf':
        break;
      case 'heal':
      case 'syncPartyHp':
        hasHeal = true;
        break;
      case 'barrier':
        hasBarrier = true;
        break;
      case 'buffSelf':
        hasBuffSelf = true;
        break;
      case 'buffTarget':
        hasBuffTarget = true;
        break;
      case 'consumeSelf':
        break;
      case 'consumeTarget':
        break;
      case 'negate':
        break;
      case 'add':
        hasBuffSelf = true;
        break;
      case 'multiply':
        hasBuffSelf = true;
        break;
      case 'merge':
        hasMerge = true;
        break;
      case 'trigger':
        hasDamage = true;
        break;
      case 'restoreDroplets':
        hasBuffSelf = true;
        break;
      case 'cleanseToxicity':
        hasHeal = true;
        break;
      case 'modifyBuffGroup':
        hasModifyBuffGroup = true;
        break;
    }
  }

  const hasSupport = hasBuffSelf || hasBuffTarget || hasMerge || hasModifyBuffGroup;
  const hasDefensive = hasHeal || hasBarrier;
  const hasOffensive = hasDamage;

  if (!hasOffensive && !hasDefensive && hasSupport) {
    return 1;
  }

  if (!hasOffensive && !hasSupport && hasDefensive) {
    return 2;
  }

  if (!hasOffensive && hasSupport && hasDefensive) {
    return 3;
  }

  if (hasOffensive && (hasSupport || hasDefensive)) {
    return 4;
  }

  if (hasOffensive && !hasSupport && !hasDefensive) {
    return 5;
  }

  return 3;
}

export function getTechniquePriority(technique: Technique): number {
  const effects = technique.effects;

  let hasDamage = false;
  let hasHeal = false;
  let hasBarrier = false;
  let hasBuffSelf = false;
  let hasBuffTarget = false;
  let hasConvertSelf = false;
  let hasMergeSelf = false;
  let hasModifyBuffGroup = false;

  for (const effect of effects) {
    switch (effect.kind) {
      case 'damage':
        hasDamage = true;
        break;
      case 'damageSelf':
        break;
      case 'heal':
        hasHeal = true;
        break;
      case 'barrier':
        hasBarrier = true;
        break;
      case 'buffSelf':
        const buffDefensive = isBuffDefensive(effect.buff);
        const buffOffensive = isBuffOffensive(effect.buff);

        if (buffOffensive) {
          hasDamage = true;
        }
        if (buffDefensive) {
          hasHeal = true;
        }

        if (!buffOffensive && !buffDefensive) {
          hasBuffSelf = true;
        }
        break;
      case 'buffTarget':
        hasBuffTarget = true;
        if (isBuffOffensive(effect.buff)) {
          hasDamage = true;
        }
        if (isBuffDefensive(effect.buff)) {
          hasHeal = true;
        }
        break;
      case 'consumeSelf':
        break;
      case 'consumeTarget':
        break;
      case 'restoreDroplets':
        hasBuffSelf = true;
        break;
      case 'cleanseToxicity':
        break;
      case 'convertSelf':
        hasConvertSelf = true;
        break;
      case 'mergeSelf':
        hasMergeSelf = true;
        break;
      case 'modifyBuffGroup':
        hasModifyBuffGroup = true;
        break;
      case 'trigger':
        hasDamage = true;
        break;
      case 'repair':
        hasBuffSelf = true;
        break;
      case 'temporaryHealth':
      case 'convertDefense':
        hasHeal = true;
        break;
      case 'permanentStatChange':
        break;
      default: {
        const exhaustiveCheck: never = effect;
        throw new Error(`Unhandled technique effect kind: ${exhaustiveCheck}`);
      }
    }
  }

  const hasSupport =
    hasBuffSelf || hasBuffTarget || hasConvertSelf || hasMergeSelf || hasModifyBuffGroup;
  const hasDefensive = hasHeal || hasBarrier;
  const hasOffensive = hasDamage;

  if (!hasOffensive && !hasDefensive && hasSupport) {
    return 1;
  }

  if (!hasOffensive && !hasSupport && hasDefensive) {
    return 2;
  }

  if (!hasOffensive && hasSupport && hasDefensive) {
    return 3;
  }

  if (hasOffensive && (hasSupport || hasDefensive)) {
    return 4;
  }

  if (hasOffensive && !hasSupport && !hasDefensive) {
    return 5;
  }

  return 3;
}
