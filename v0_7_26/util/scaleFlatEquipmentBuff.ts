import type { Buff, BuffEffect, TriggerSourceBuffReference } from '../types/buff';
import { combatStatistics, type CombatStatistic, type Scaling } from '../types/stat';

const sparScaledEquipmentStats: ReadonlySet<CombatStatistic> = new Set([
  'maxhp',
  'hp',
  'maxbarrier',
  'barrier',
  'power',
]);

export const shouldScaleEquipmentStatForSpar = (stat: CombatStatistic): boolean =>
  sparScaledEquipmentStats.has(stat);

const isBuff = (value: Buff | TriggerSourceBuffReference): value is Buff => 'name' in value;

const scaleFlatValue = (value: Scaling, multiplier: number): Scaling => ({
  ...value,
  value: value.value * multiplier,
  ...(value.additiveEqn ? { additiveEqn: `(${value.additiveEqn}) * ${multiplier}` } : {}),
  ...(value.max?.stat === undefined && value.max
    ? { max: scaleFlatValue(value.max, multiplier) }
    : {}),
});

function scaleEffect(
  effect: BuffEffect,
  multiplier: number,
  scaledBuffs: WeakMap<Buff, Buff>,
): BuffEffect {
  switch (effect.kind) {
    case 'buffSelf':
      return {
        ...effect,
        buff: isBuff(effect.buff) ? scaleBuff(effect.buff, multiplier, scaledBuffs) : effect.buff,
      };
    case 'buffTarget':
      return { ...effect, buff: scaleBuff(effect.buff, multiplier, scaledBuffs) };
    case 'merge':
      return { ...effect, targetBuff: scaleBuff(effect.targetBuff, multiplier, scaledBuffs) };
    case 'convertSelf':
      return { ...effect, target: scaleBuff(effect.target, multiplier, scaledBuffs) };
    case 'defer':
      return {
        ...effect,
        effects: effect.effects.map((nested) => scaleEffect(nested, multiplier, scaledBuffs)),
      };
    default:
      return effect;
  }
}

function scaleEffects(
  effects: BuffEffect[] | undefined,
  multiplier: number,
  scaledBuffs: WeakMap<Buff, Buff>,
): BuffEffect[] | undefined {
  return effects?.map((effect) => scaleEffect(effect, multiplier, scaledBuffs));
}

function scaleBuff(buff: Buff, multiplier: number, scaledBuffs: WeakMap<Buff, Buff>): Buff {
  const existing = scaledBuffs.get(buff);
  if (existing) return existing;

  const scaled: Buff = { ...buff };
  scaledBuffs.set(buff, scaled);

  if (buff.stats) {
    const stats = { ...buff.stats };
    for (const stat of combatStatistics) {
      const value = stats[stat];
      if (shouldScaleEquipmentStatForSpar(stat) && value && value.stat === undefined) {
        stats[stat] = scaleFlatValue(value, multiplier);
      }
    }
    scaled.stats = stats;
  }

  if (buff.childBuffs) {
    scaled.childBuffs = buff.childBuffs.map((child) => ({
      ...child,
      buff: scaleBuff(child.buff, multiplier, scaledBuffs),
    }));
  }

  const effectFields: Array<
    keyof Pick<
      Buff,
      | 'beforeTechniqueEffects'
      | 'afterTechniqueEffects'
      | 'onStackGainEffects'
      | 'onRoundEffects'
      | 'onRoundStartEffects'
      | 'onCombatStartEffects'
    >
  > = [
    'beforeTechniqueEffects',
    'afterTechniqueEffects',
    'onStackGainEffects',
    'onRoundEffects',
    'onRoundStartEffects',
    'onCombatStartEffects',
  ];
  for (const field of effectFields) {
    const effects = scaleEffects(buff[field], multiplier, scaledBuffs);
    if (effects) scaled[field] = effects;
  }

  if (buff.triggeredBuffEffects) {
    scaled.triggeredBuffEffects = buff.triggeredBuffEffects.map((trigger) => ({
      ...trigger,
      effects: trigger.effects.map((effect) => scaleEffect(effect, multiplier, scaledBuffs)),
    }));
  }
  if (buff.blockTriggerEffects) {
    scaled.blockTriggerEffects = buff.blockTriggerEffects.map((trigger) => ({
      ...trigger,
      effects: trigger.effects.map((effect) => scaleEffect(effect, multiplier, scaledBuffs)),
    }));
  }
  if (buff.interceptBuffEffects) {
    scaled.interceptBuffEffects = buff.interceptBuffEffects.map((trigger) => ({
      ...trigger,
      effects: trigger.effects.map((effect) => scaleEffect(effect, multiplier, scaledBuffs)),
    }));
  }
  if (buff.damageInterceptorEffects) {
    scaled.damageInterceptorEffects = buff.damageInterceptorEffects.map((trigger) => ({
      ...trigger,
      ...(trigger.effects
        ? {
            effects: trigger.effects.map((effect) => scaleEffect(effect, multiplier, scaledBuffs)),
          }
        : {}),
    }));
  }
  if (buff.techniqueAmplifierEffects) {
    scaled.techniqueAmplifierEffects = buff.techniqueAmplifierEffects.map((trigger) => ({
      ...trigger,
      ...(trigger.effects
        ? {
            effects: trigger.effects.map((effect) => scaleEffect(effect, multiplier, scaledBuffs)),
          }
        : {}),
    }));
  }
  if (buff.buffAmplifierEffects) {
    scaled.buffAmplifierEffects = buff.buffAmplifierEffects.map((trigger) => ({
      ...trigger,
      ...(trigger.effects
        ? {
            effects: trigger.effects.map((effect) => scaleEffect(effect, multiplier, scaledBuffs)),
          }
        : {}),
    }));
  }
  if (buff.guardianIntercept?.onDestroyed) {
    scaled.guardianIntercept = {
      ...buff.guardianIntercept,
      onDestroyed: buff.guardianIntercept.onDestroyed.map((effect) =>
        scaleEffect(effect, multiplier, scaledBuffs),
      ),
    };
  }

  return scaled;
}

/** Scale flat combat-stat values on equipment-provided buffs for lower-realm spars. */
export const scaleFlatEquipmentBuff = (buff: Buff, multiplier: number): Buff =>
  multiplier < 1 ? scaleBuff(buff, multiplier, new WeakMap()) : buff;
