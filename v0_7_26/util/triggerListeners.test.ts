import { describe, expect, test } from 'vitest';
import { dataModules } from '../test/dataModules';
import type { Buff } from '../types/buff';

const isBuff = (value: unknown): value is Buff => {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.name === 'string' &&
    typeof candidate.canStack === 'boolean' &&
    typeof candidate.stacks === 'number'
  );
};

const collect = (): { buffs: Buff[]; triggerKeys: string[] } => {
  const seen = new Set<object>();
  const buffs = new Set<Buff>();
  const triggerKeys = new Set<string>();

  const visit = (value: unknown): void => {
    if (typeof value !== 'object' || value === null || seen.has(value)) return;
    seen.add(value);
    if (isBuff(value)) buffs.add(value);

    const record = value as Record<string, unknown>;
    if (typeof record.triggerKey === 'string') triggerKeys.add(record.triggerKey);
    for (const child of Object.values(record)) visit(child);
  };

  for (const module of dataModules) {
    for (const exported of Object.values(module)) visit(exported);
  }

  return { buffs: [...buffs], triggerKeys: [...triggerKeys] };
};

const BUFF_EFFECT_KINDS = [
  'damage',
  'damageSelf',
  'heal',
  'barrier',
  'temporaryHealth',
  'buffSelf',
  'consumeSelf',
  'buffTarget',
  'consumeTarget',
  'negate',
  'add',
  'multiply',
  'merge',
  'trigger',
  'cleanseToxicity',
  'modifyBuffGroup',
  'setState',
  'convertSelf',
  'repair',
  'consumeInventoryItem',
  'defer',
];

const TECHNIQUE_EFFECT_KINDS = [
  'buffSelf',
  'consumeSelf',
  'buffTarget',
  'consumeTarget',
  'damage',
  'damageSelf',
  'barrier',
  'heal',
  'temporaryHealth',
  'convertSelf',
  'mergeSelf',
  'cleanseToxicity',
  'modifyBuffGroup',
  'trigger',
  'repair',
  'permanentStatChange',
];

const TECHNIQUE_SCHOOLS = ['weapon', 'blood', 'fist', 'celestial', 'cloud', 'blossom', 'none'];
const DAMAGE_TYPES = ['true', 'corrupt', 'disruption', 'normal'];

const BUILT_IN_TRIGGERS = [
  'afterTechnique',
  'barrierBroken',
  'immediateBarrierBreak',
  'barrierGained',
  'blockDamage',
  'critBarrier',
  'critDamage',
  'critHeal',
  'damageBlocked',
  'damageDealt',
  'damageHp',
  'fullBarrier',
  'fullHeal',
  'fullTempHealth',
  'guardianDestroyed',
  'healthHealed',
  'meteorMassBoost',
  'overHeal',
  'overTempHealth',
  'puppetDestroyed',
  'takeDamage',
  'takeBarrierDamage',
  'takeSelfDamage',
  'takeEnemyDamage',
  'tempHealthAbsorbed',
  'tempHealthBlocked',
  'tempHealthDepleted',
  'temporaryHealthGained',
  'critTempHealth',
  'technique.schools',
  'technique.start',
  'technique.complete',
];

const isOneOf = (value: string, values: string[]): boolean => values.includes(value);

const isValidTrigger = (trigger: string, customTriggerKeys: Set<string>): boolean => {
  if (BUILT_IN_TRIGGERS.includes(trigger) || customTriggerKeys.has(trigger)) return true;

  const [prefix, suffix] = trigger.split('.', 2);
  if (prefix === 'use' && suffix !== undefined) {
    return (
      isOneOf(suffix, TECHNIQUE_SCHOOLS) ||
      suffix === 'origin' ||
      suffix === 'artefact' ||
      isOneOf(suffix, BUFF_EFFECT_KINDS) ||
      isOneOf(suffix, TECHNIQUE_EFFECT_KINDS)
    );
  }

  if (trigger.startsWith('technique.use.')) {
    return isOneOf(trigger.slice('technique.use.'.length), TECHNIQUE_EFFECT_KINDS);
  }

  if (trigger.startsWith('buff.use.')) {
    return isOneOf(trigger.slice('buff.use.'.length), BUFF_EFFECT_KINDS);
  }

  if (trigger.startsWith('takeDamage-')) {
    return isOneOf(trigger.slice('takeDamage-'.length), DAMAGE_TYPES);
  }

  if (trigger.startsWith('damageHpOrBarrier-')) {
    return isOneOf(trigger.slice('damageHpOrBarrier-'.length), TECHNIQUE_SCHOOLS);
  }
  if (trigger.startsWith('damageHp-')) {
    return (
      trigger.slice('damageHp-'.length) === 'normal' ||
      isOneOf(trigger.slice('damageHp-'.length), TECHNIQUE_SCHOOLS)
    );
  }

  return (
    /^(consume|spend|beforeApplyBuff|createBuff|guardianBroken|broken)\..+$/.test(trigger) ||
    /^convert\..+\..+$/.test(trigger)
  );
};

describe('combat trigger listeners', () => {
  test('every listener uses a valid trigger', () => {
    const { buffs, triggerKeys } = collect();
    expect(buffs.length).toBeGreaterThan(0);
    const customTriggerKeys = new Set(triggerKeys);
    const invalid: string[] = [];

    for (const buff of buffs) {
      for (const entry of buff.triggeredBuffEffects ?? []) {
        if (!isValidTrigger(entry.trigger, customTriggerKeys)) {
          invalid.push(`${buff.name}: triggeredBuffEffects: ${entry.trigger}`);
        }
      }
      for (const entry of buff.blockTriggerEffects ?? []) {
        if (!isValidTrigger(entry.trigger, customTriggerKeys)) {
          invalid.push(`${buff.name}: blockTriggerEffects: ${entry.trigger}`);
        }
      }
    }

    expect(invalid, `Invalid combat trigger listeners:\n${invalid.join('\n')}`).toEqual([]);
  });

});
