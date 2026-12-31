import type {
  BattleArt,
  BattleArtCondition,
  BattleArtEffect,
  BattleBuff,
  BattleRange,
  BattleStat,
  BattleTarget,
  BattleTargetGroup,
  BattleArtTargetting,
  BattleTargetMetric,
} from '../types/battleArt';
import type { BattleUnit, BattleBuffStackState } from '../types/battle';
import type { Scaling } from '../types/stat';
import { evaluateScaling } from '../util/evaluateScaling';
import { tr, resolveEnglish, getGlobalLanguage } from '../util/translation';
import { formatNumber } from '../util/formatNumber';
import { flag } from '../util/flag';
import { battleBuffMap } from '../data/battleArts/battleBuffs';

import type { LazyScope } from '../util/variableScope';
import type { Translatable } from '../types/translatable';
import {
  asAmount,
  finalizeTooltipText,
  substituteTemplatePlaceholders,
} from '../components/tooltip/tooltipUtils';
import { BATTLE_RANGE, realmAttributes } from './rules';
import { resolveImagePack } from '../util/resolveImagePack';
import { describeScaling } from '../components/tooltip/describeScaling';
import {
  getBattleTargetGroup,
  getBattleEffectTargetting,
  getBattleFieldTargetting,
  getBattleTargetting,
} from './targetting';

/** Compose English text. Translation happens once on the complete tooltip. */
export function expandBattleTemplate(
  value: Translatable,
  variables?: Record<string, Translatable | number>,
): string {
  const expanded: Record<string, Translatable> = {};
  for (const [key, variable] of Object.entries(variables ?? {}))
    expanded[key] = typeof variable === 'number' ? formatNumber(variable) : variable;
  return resolveEnglish(tr(resolveEnglish(value), expanded));
}

function isScaling(value: unknown): value is Scaling {
  // JSON saves omit stat when it is undefined, so its presence cannot identify scaling.
  return (
    typeof value === 'object' &&
    value !== null &&
    'value' in value &&
    typeof value.value === 'number'
  );
}

export function resolveBattleTooltip(
  tooltip: Translatable,
  effects: BattleArtEffect[],
  scope: LazyScope,
  options: { fragment?: boolean } = {},
): string {
  const values = new Map<string, string>();
  const collectScaling = (value: Scaling, indexedKey: string, kindKey: string) => {
    const amount = evaluateScaling(value, scope, 1);
    const coefficient = value.max && value.max.stat === value.stat && value.max.scaling === value.scaling && value.max.eqn === value.eqn
      ? Math.min(value.value, value.max.value) : value.value;
    const entries: [string, string][] = [
      ['', asAmount(amount)],
      ['.percentage', asAmount(`${formatNumber(evaluateScaling(value, scope, 1))}%`)],
      ['.percent', asAmount(`${formatNumber(coefficient * 100)}%`)],
      ['.stacks', expandBattleTemplate(amount === 1 ? '{amount} stack' : '{amount} stacks', { amount: asAmount(amount) })],
      ['.seconds', asAmount(expandBattleTemplate('{time}s', { time: formatNumber(evaluateScaling(value, scope, 1)) }))],
    ];
    for (const [suffix, amount] of entries) {
      values.set(indexedKey + suffix, amount);
      if (!values.has(kindKey + suffix)) values.set(kindKey + suffix, amount);
    }
    if (value.max) collectScaling(value.max, indexedKey + '.max', kindKey + '.max');
  };
  const collect = (entries: BattleArtEffect[], prefix = '') => {
    entries.forEach((effect, index) => {
      for (const [key, value] of Object.entries(effect))
        if (isScaling(value))
          collectScaling(value, `${prefix}[${index}].${key}`, `${effect.kind}.${key}`);
      if (effect.kind === 'createBuff') {
        for (const [stat, scaling] of Object.entries(effect.buff.stats ?? {}))
          collectScaling(scaling, `${prefix}[${index}].buff.stats.${stat}`, `createBuff.stats.${stat}`);
        for (const [key, value] of Object.entries(effect.initialState ?? {}))
          collectScaling(
            value,
            `${prefix}[${index}].initialState.${key}`,
            `createBuff.initialState.${key}`,
          );
        if (effect.buff.duration)
          collectScaling(effect.buff.duration, `${prefix}[${index}].duration`, 'createBuff.duration');
      }
      if (effect.kind === 'grantResource' && effect.limit) {
        collectScaling(effect.limit.perSecond, `${prefix}[${index}].limit.perSecond`, 'grantResource.limit.perSecond');
        collectScaling(effect.limit.burst, `${prefix}[${index}].limit.burst`, 'grantResource.limit.burst');
      }
      if (effect.kind === 'field' || effect.kind === 'consumeSummon' || effect.kind === 'sequence')
        collect(effect.effects ?? [], `${prefix}[${index}].effects`);
      if (effect.onSuccess) collect(effect.onSuccess, `${prefix}[${index}].onSuccess`);
      if (effect.kind === 'damage' && effect.finalEffects)
        collect(effect.finalEffects, `${prefix}[${index}].finalEffects`);
    });
  };
  collect(effects);
  return options.fragment
    ? substituteTemplatePlaceholders(expandBattleTemplate(tooltip), values)
    : finalizeTooltipText(substituteTemplatePlaceholders(expandBattleTemplate(tooltip), values));
}

export const battleStatLabels: Record<BattleStat, Translatable> = {
  maxhp: 'Maximum Health',
  maxbarrier: 'Maximum Barrier',
  power: tr('Power', undefined, 'combatStat'),
  damageBoost: 'Damage',
  vulnerability: tr('Vulnerability', undefined, 'combatStat'),
  weakness: tr('Weakness', undefined, 'combatStat'),
  healingBoost: tr('Healing', undefined, 'combatStat'),
  damageReduction: 'Damage Reduction',
  actionSpeed: 'Action Speed',
  movementSpeed: tr('Movement Speed', undefined, 'combatStat'),
  martialResourceGain: 'Martial Resource Gain',
};
const percentageBattleStats = new Set<BattleStat>([
  'damageBoost',
  'healingBoost',
  'damageReduction',
  'weakness',
  'vulnerability',
  'actionSpeed',
  'movementSpeed',
  'martialResourceGain',
]);
export const battleTriggerLabels: Record<string, string> = {
  attackDodged: 'Each time you dodge an attack',
  applied: 'On application',
  defeated: 'On defeat',
  attackReleased: 'After an enemy attack',
  martialReleased: 'After a Martial',
  damageTaken: 'After taking damage',
  directHitTaken: 'Each time you are hit',
  scriptDetonated: 'After detonating inscriptions',
  curseFulfilled: 'After fulfilling a curse',
  resourcesSpent: 'Resources spent',
  damageDealt: 'Each time you deal damage',
  attacksLanded: 'Attacks landed',
  specialsReleased: 'Specials released',
};

export function describeBattleTrigger(trigger: string, effects: string): string {
  return expandBattleTemplate('{trigger}, {effects}', {
    trigger,
    effects: effects.charAt(0).toLowerCase() + effects.slice(1),
  });
}

export function battlePreviewScope(art: BattleArt, unit: BattleUnit): LazyScope {
  const values: Record<string, number> = {
    ...unit.variables,
    power: unit.power,
    basePower: (unit.definition.stats ?? realmAttributes(unit.definition.realm)).power,
    age: 0,
    time: 0,
    maxhp: unit.maxhp,
    hp: unit.hp,
    barrier: unit.barrier,
    maxbarrier: unit.maxbarrier,
    consumed: 0,
    recipients: 1,
    stacks: 1,
    tick: 1,
    amount: 1,
    distance: 3,
  };
  for (const [name, state] of Object.entries(unit.resources)) values[name] = state.stacks;
  for (const requirement of art.requirements ?? [])
    values[requirement.resource] = Math.max(values[requirement.resource] ?? 0, requirement.amount);
  for (const [name, value] of Object.entries(values)) values[flag(name)] = value;
  const scope: LazyScope = {
    get: (key) => values[key],
    getObject: (key) => (key === 'target' || key === 'source' ? values : undefined),
  };
  for (const cost of art.costs ?? []) values.consumed += evaluateScaling(cost.amount, scope, 1);
  return scope;
}

function describeResourceCondition(condition: BattleArtCondition): string | undefined {
  let resource: string;
  let amount: number;
  let comparison: string;
  let subject = expandBattleTemplate('you have');
  if (condition.kind === 'resource') {
    resource = condition.resource;
    amount = condition.amount;
    comparison = condition.mode === 'less' ? '<' : condition.mode === 'equal' ? '==' : '>=';
    if (condition.target && condition.target !== 'self') subject = expandBattleTemplate('the target has');
  } else {
    const match = /^([a-zA-Z]\w*)\s*(<=|>=|==|<|>)\s*(\d+(?:\.\d+)?)$/.exec(
      condition.condition.trim(),
    );
    if (!match) return undefined;
    const status = Object.values(battleBuffMap).find((buff) => flag(buff.name) === match[1]);
    if (status && Number(match[3]) === 0 && (match[2] === '<=' || match[2] === '=='))
      return expandBattleTemplate('If you do not have {status},', {
        status: `<name>${expandBattleTemplate(status.displayName ?? status.name)}</name>`,
      });
    if (!status) return undefined;
    resource = status.name;
    comparison = match[2];
    amount = Number(match[3]);
  }
  const phrases: Record<string, string> = {
    '<': 'fewer than',
    '<=': 'at most',
    '>': 'more than',
    '>=': 'at least',
    '==': 'exactly',
  };
  return expandBattleTemplate('If {subject} {comparison} {amount} {resource},', {
    subject,
    comparison: expandBattleTemplate(phrases[comparison]),
    amount: asAmount(amount),
    resource: `<name>${expandBattleTemplate(battleBuffMap[resource]?.displayName ?? resource)}</name>`,
  });
}

export interface BattleEffectDetail {
  name: string;
  title: Translatable;
  icon: string;
  lines: string[];
  kind?: 'buff';
  canStack?: boolean;
  maxStacks?: number;
  stacks?: number;
}

function battleBuffHasDamageReduction(buff: BattleBuff): boolean {
  return Boolean(buff.stats?.damageReduction || buff.ownedStats?.stats.damageReduction);
}

function describeDamageReductionDetail(icon: string): BattleEffectDetail {
  return {
    name: 'Damage Reduction',
    title: 'Damage Reduction',
    icon,
    lines: [
      'Reduces incoming damage before it is applied to <n>Barrier</n> or <n>Health</n>. <n>True Damage</n> ignores it.',
    ],
  };
}

interface BattleEffectDescriptionOptions {
  field?: boolean;
  incoming?: boolean;
  /** The root recipients have already been described above the effect text. */
  targetInHeader?: boolean;
  buff?: BattleBuff;
  /** Like technique buff tooltips, move referenced rules into auxiliary panels. */
  addDetail?: (detail: BattleEffectDetail) => void;
  target?: BattleTarget;
  range?: BattleRange;
  art?: BattleArt;
  targetting?: BattleArtTargetting;
  perStack?: boolean;
  sourceLabel?: string;
}

/** Per-stack previews of shared burns use the captured Power of their contributors. */
export function battleBuffSourceValues(
  definition: BattleBuff,
  state: BattleBuffStackState,
): Record<string, number> | undefined {
  if (!definition.intervalEffects?.some(entry => entry.source === 'applier') &&
      !definition.triggeredEffects?.some(entry => entry.source === 'applier')) return;
  const sources = Object.values(state.sources ?? {}).filter((source) => source.stacks > 0);
  const total = sources.reduce((sum, source) => sum + source.stacks, 0);
  if (!total) return;
  const values: Record<string, number> = {};
  for (const source of sources)
    for (const [key, value] of Object.entries(source.context.values))
      values[key] = (values[key] ?? 0) + value * source.stacks / total;
  return values;
}

function describeBattleSummon(
  effect: Extract<BattleArtEffect, { kind: 'summon' }>,
  scope: LazyScope,
  options: BattleEffectDescriptionOptions,
  depth: number,
): BattleEffectDetail {
  const definition = effect.unit;
  const nativeScope: LazyScope = {
    get: (key) =>
      key === 'power' ? (scope.get('basePower') ?? scope.get('power')) : scope.get(key),
    getObject: scope.getObject,
  };
  const stats = {
    maxhp: Math.max(1, evaluateScaling(definition.stats.maxhp, nativeScope, 1)),
    power: Math.max(0, evaluateScaling(definition.stats.power, nativeScope, 1)),
    maxbarrier: Math.max(0, evaluateScaling(definition.stats.maxbarrier, nativeScope, 1)),
    speed: Math.max(0, evaluateScaling(definition.stats.speed, nativeScope, 1)),
  };
  const values: Record<string, number> = {
    ...definition.additionalVariables,
    ...stats,
    hp: stats.maxhp,
    basePower: stats.power,
    barrier: 0,
    age: 0,
    time: 0,
    consumed: 0,
    stacks: 1,
    tick: 1,
    recipients: 1,
  };
  for (const [key, value] of Object.entries(values)) values[flag(key)] = value;
  const summonScope: LazyScope = {
    get: (key) => values[key],
    getObject: (key) => (key === 'source' || key === 'target' ? values : undefined),
  };
  const lines = [expandBattleTemplate('Health: {amount}', { amount: asAmount(stats.maxhp) })];
  if (definition.reflection) {
    lines.push(expandBattleTemplate('Shatters after <num>{hits}</num> damaging [[{hits} | 1 : hit | hits]].', { hits: definition.reflection.hits }));
    if (definition.reflection.copyMartial)
      lines.push(expandBattleTemplate("Mirrors the ally's Martial Art at <num>{power}%</num> Power.", {
        power: formatNumber(definition.stats.power.value * 100),
      }));
  }
  const resourceGain = definition.reflection?.resourceGain;
  if (resourceGain)
    lines.push(expandBattleTemplate(resourceGain.trigger === 'damageTaken'
      ? 'Each damaging hit grants the copied ally <num>{amount}</num> Martial resource [[{amount} | 1 : stack | stacks]].'
      : resourceGain.every === 1
        ? 'Each Martial attack grants the copied ally <num>{amount}</num> Martial resource [[{amount} | 1 : stack | stacks]].'
      : 'Every <num>{every}</num> Martial [[{every} | 1 : attack | attacks]], grant the copied ally <num>{amount}</num> Martial resource [[{amount} | 1 : stack | stacks]].', {
      every: resourceGain.every,
      amount: resourceGain.amount,
    }));
  if (stats.maxbarrier > 0)
    lines.push(expandBattleTemplate('Maximum Barrier: {amount}', { amount: asAmount(stats.maxbarrier) }));
  if (effect.duration)
    lines.push(
      expandBattleTemplate('Duration: <num>{duration}</num> seconds', {
        duration: formatNumber(evaluateScaling(effect.duration, scope, 1)),
      }),
    );
  for (const periodic of definition.intervalEffects ?? []) {
    const effects = describeBattleEffects(
      periodic.effects,
      summonScope,
      {
        targetting: definition.targetting,
        addDetail: options.addDetail,
        sourceLabel: expandBattleTemplate('the summon'),
      },
      depth + 1,
    ).join(' ');
    if (effects)
      lines.push(
        expandBattleTemplate(
          periodic.immediate
            ? 'On summon and every <num>{interval}s</num>, {effects}'
            : 'Every <num>{interval}s</num>, {effects}',
          {
            interval: formatNumber(periodic.interval),
            effects: effects.charAt(0).toLowerCase() + effects.slice(1),
          },
        ),
      );
  }
  for (const ability of definition.reflection?.copyMartial ? [] : Object.values(definition.arts)) {
    if (!ability) continue;
    const targetting = getBattleTargetting(ability);
    const targetInHeader =
      targetting.target !== 'self' &&
      (targetting.type === undefined || targetting.type === 'individual');
    if (targetInHeader) lines.push(describeBattleArtTargetting(ability));
    const abilityOptions: BattleEffectDescriptionOptions = {
      art: ability,
      targetInHeader,
      addDetail: options.addDetail,
      sourceLabel: expandBattleTemplate('the summon'),
    };
    const effects = describeBattleEffects(ability.effects, summonScope, abilityOptions, depth + 1);
    const description = ability.tooltip
      ? [resolveBattleTooltip(ability.tooltip, ability.effects, summonScope)]
      : effects;
    if (ability.cooldown > 0 && description.length)
      lines.push(
        expandBattleTemplate('Every <num>{interval}s</num>, {effects}', {
          interval: formatNumber(ability.cooldown),
          effects: description.join(' ').replace(/^./, (letter) => letter.toLowerCase()),
        }),
      );
    else lines.push(...description);
    for (const triggered of ability.triggeredEffects ?? []) {
      const response = describeBattleEffects(
        triggered.effects,
        summonScope,
        abilityOptions,
        depth + 1,
      );
      if (response.length)
        lines.push(
          describeBattleTrigger(
            expandBattleTemplate(battleTriggerLabels[triggered.trigger] ?? triggered.trigger),
            response.join(' '),
          ),
        );
    }
  }
  if (definition.diesWithoutTargets) lines.push(expandBattleTemplate('Dies without a valid target.'));
  return {
    name: `summon:${definition.name}`,
    title: definition.displayName ?? definition.name,
    icon: resolveImagePack(definition.image).idle,
    lines,
  };
}

function isBattleStat(stat: string): stat is BattleStat {
  return Object.prototype.hasOwnProperty.call(battleStatLabels, stat);
}

export function describeBattleStats(
  stats: BattleBuff['stats'],
  scope: LazyScope,
  recipients?: string,
): string[] {
  return Object.entries(stats ?? {}).map(([stat, amount]) => {
    if (!isBattleStat(stat)) throw new Error('Unknown battle stat: ' + stat);
    return describeBattleStat(stat, amount, scope, recipients);
  });
}

function describeBattleStat(
  stat: BattleStat,
  amount: Scaling,
  scope: LazyScope,
  recipients?: string,
): string {
  const equation = amount.eqn ?? '';
  const range = /\bdistance\s*<=\s*(\d+(?:\.\d+)?)/.exec(equation)?.[1];
  const statLabel = expandBattleTemplate(battleStatLabels[stat]);
  const label =
    stat === 'damageBoost' && range !== undefined && Number(range) <= BATTLE_RANGE.touch
      ? expandBattleTemplate('Melee Damage')
      : statLabel;
  const perUnitScope: LazyScope = {
    get: (key) => (key === amount.scaling ? 1 : scope.get(key)),
    getObject: scope.getObject,
  };
  const scaling = describeScaling(
    amount.max
      ? {
          ...amount,
          max: {
            value: evaluateScaling(amount.max, scope, 1),
            stat: undefined,
          },
        }
      : amount,
    {},
    percentageBattleStats.has(stat) ? 'percentage' : undefined,
  );
  return expandBattleTemplate(
    recipients ? 'Grant {amount} {stat} to {recipients}{scaling}.' : '{stat}: {amount}{scaling}',
    {
      recipients: recipients ?? '',
      stat: label,
      amount: describeBattleStatAmount(stat, amount, perUnitScope),
      scaling: expandBattleTemplate(scaling),
    },
  );
}

export function describeBattleBuff(
  resource: BattleBuff,
  scope: LazyScope,
  addDetail?: BattleEffectDescriptionOptions['addDetail'],
  depth = 0,
): BattleEffectDetail {
  const lines: string[] = [];
  const nestedOptions: BattleEffectDescriptionOptions = {
    targetting: resource.targetting,
    buff: resource,
    addDetail,
  };
  const perStackScope: LazyScope = {
    get: (key) => (key === 'stacks' ? Math.max(1, scope.get(resource.name) ?? 1) : scope.get(key)),
    getObject: (key) => key === 'status'
      ? (scope.getObject?.(key) ?? resource.additionalVariables)
      : scope.getObject?.(key),
  };
  if (resource.statsTooltip)
    lines.push(resolveBattleTooltip(resource.statsTooltip, [], perStackScope));
  else lines.push(...describeBattleStats(resource.stats, perStackScope));
  if (resource.ownedStats) {
    for (const [stat, amount] of Object.entries(resource.ownedStats.stats)) {
      if (!isBattleStat(stat)) throw new Error('Unknown battle stat: ' + stat);
      lines.push(describeBattleStat(stat, amount, perStackScope, expandBattleTemplate(resource.ownedStats.label)));
    }
  }
  if (addDetail && battleBuffHasDamageReduction(resource))
    addDetail(describeDamageReductionDetail(resource.icon));
  if (resource.tooltip) {
    if (addDetail)
      describeBattleEffects(
        [
          ...(resource.intervalEffects ?? []).flatMap((entry) => entry.effects),
          ...(resource.triggeredEffects ?? []).flatMap((entry) => entry.effects),
        ],
        perStackScope,
        nestedOptions,
        depth + 1,
      );
    lines.push(
      resolveBattleTooltip(
        resource.tooltip,
        [
          ...(resource.intervalEffects ?? []).flatMap((entry) => entry.effects),
          ...(resource.triggeredEffects ?? []).flatMap((entry) => entry.effects),
        ],
        resource.inscription ? {
          get: key => key === 'stacks' ? 1 : perStackScope.get(key),
          getObject: perStackScope.getObject,
        } : perStackScope,
      ),
    );
  } else {
    for (const periodic of resource.intervalEffects ?? []) {
      const perStack = periodic.effects.some(
        (effect) => 'amount' in effect && effect.amount.scaling === 'stacks',
      );
      const condition = periodic.condition
        ? describeResourceCondition(periodic.condition)
        : undefined;
      const effects =
        (condition ? condition + ' ' : '') +
        describeBattleEffects(
          periodic.effects,
          perStack
            ? {
                get: (key) => (key === 'stacks' ? 1 : perStackScope.get(key)),
                getObject: perStackScope.getObject,
              }
            : perStackScope,
          { ...nestedOptions, perStack: true, incoming: periodic.source === 'applier' },
          depth + 1,
        ).join(' ');
      lines.push(
        expandBattleTemplate(periodic.once ? 'After <num>{interval}s</num>, {effects}' : 'Every <num>{interval}s</num>, {effects}', {
          interval: formatNumber(periodic.interval),
          effects: effects.charAt(0).toLowerCase() + effects.slice(1),
        }),
      );
    }
    for (const triggered of resource.triggeredEffects ?? [])
      lines.push(
        describeBattleTrigger(
          triggered.every && triggered.trigger === 'martialReleased'
            ? expandBattleTemplate('Every <num>{count}</num> Martial attacks', { count: triggered.every })
            : expandBattleTemplate(battleTriggerLabels[triggered.trigger] ?? triggered.trigger),
          describeBattleEffects(triggered.effects, perStackScope, nestedOptions, depth + 1).join(' '),
        ),
      );
  }
  if (resource.inscription) lines.push(expandBattleTemplate('Lasts for the rest of the battle.'));
  if (resource.duration)
    lines.push(
      expandBattleTemplate('Lasts <num>{duration}s</num>.', {
        duration: formatNumber(evaluateScaling(resource.duration, scope, 1)),
      }),
    );
  return {
    name: resource.name,
    title: resource.displayName ?? resource.name,
    icon: resource.icon,
    lines,
    kind: 'buff',
    canStack: resource.canStack,
    stacks: scope.get(resource.name),
    maxStacks: resource.maxStacks ? evaluateScaling(resource.maxStacks, scope, 1) : undefined,
  };
}

export const battleRangeLabels: Record<BattleRange | 'self', string> = {
  self: 'Self',
  touch: 'Melee',
  close: 'Close',
  far: 'Far',
};

function describeBattleTargetMetric(metric: BattleTargetMetric): string {
  if (typeof metric === 'object')
    return expandBattleTemplate('<name>{resource}</name> stacks', {
      resource: expandBattleTemplate(battleBuffMap[metric.resource]?.displayName ?? metric.resource),
    });
  const labels: Record<Exclude<BattleTargetMetric, { resource: string }>, string> = {
    health: 'health',
    healthPercent: 'health percentage',
    maxHealth: 'maximum health',
    missingHealth: 'missing health',
    missingHealthPercent: 'missing health percentage',
    barrier: 'barrier',
    barrierPercent: 'barrier percentage',
    maxBarrier: 'maximum barrier',
    missingBarrier: 'missing barrier',
    missingBarrierPercent: 'missing barrier percentage',
    power: '<name>Power</name>',
    basePower: '<name>Base Power</name>',
    positiveTimedBuffStacks: 'temporary buff stacks',
    finisherQi: '<name>Finisher Qi</name>',
    finisherQiPercent: '<name>Finisher Qi</name> percentage',
    resources: 'resource stacks',
    movementSpeed: '<name>Movement Speed</name>',
    martialOutput: 'Martial damage output',
    enemyDistance: 'distance to an enemy',
    actionSpeed: '<name>Action Speed</name>',
  };
  return expandBattleTemplate(labels[metric]);
}

export function describeBattleArtTargetting(art: BattleArt): string {
  const group = getBattleTargetting(art);
  let targets = finalizeTooltipText(
    describeBattleRecipients(group, art, { header: true, selection: true }),
    false,
  );
  const threshold =
    group.condition?.kind === 'condition'
      ? /^target\.hp\s*([<>])\s*target\.maxhp\s*\*\s*(\d+(?:\.\d+)?)$/.exec(
          group.condition.condition,
        )
      : undefined;
  if (threshold)
    targets = expandBattleTemplate(threshold[1] === '<' ? '{targets}, below {threshold} health' : '{targets}, above {threshold} health', {
      targets,
      threshold: asAmount(`${formatNumber(Number(threshold[2]) * 100)}%`),
    });
  return finalizeTooltipText(expandBattleTemplate('Target: {targets}', { targets }));
}

function describeBattleRecipients(
  group: BattleTargetGroup,
  art?: Pick<BattleArt, 'targetting'>,
  options: { field?: boolean; header?: boolean; selection?: boolean; sourceLabel?: string } = {},
): string {
  if (group.target === 'self') return expandBattleTemplate(options.header ? 'Self' : 'yourself');
  if (group.type === 'all') {
    const targets = {
      enemy: 'enemies',
      ally: 'allies',
      selfOrAlly: 'friendly units',
      owned: 'summons',
    };
    return group.school
      ? expandBattleTemplate('all {school} {targets}', {
          school: `<name>${expandBattleTemplate(group.school.charAt(0).toUpperCase() + group.school.slice(1))}</name>`,
          targets: expandBattleTemplate(group.familyLabel ?? targets[group.target]),
        })
      : expandBattleTemplate('all {targets}', { targets: expandBattleTemplate(group.familyLabel ?? targets[group.target]) });
  }
  if (
    group.target === 'enemy' &&
    (group.type === undefined || group.type === 'individual') &&
    group.selection === 'marked'
  )
    return expandBattleTemplate(
      options.header
        ? 'Marked enemy within <name>{range}</name> range'
        : 'your marked <name>{range}</name> enemy',
      {
        range: expandBattleTemplate(battleRangeLabels[group.range]),
      },
    );
  const multiple =
    group.type === 'circle' ||
    group.type === 'cone' ||
    group.type === 'line' ||
    group.count > 1 ||
    group.target === 'linked';
  const labels = {
    enemy: multiple ? 'enemies' : 'enemy',
    ally: multiple ? 'allies' : 'ally',
    selfOrAlly: multiple ? 'friendly units' : 'ally',
    owned: multiple ? 'summons' : 'summon',
    linked: multiple ? 'linked units' : 'linked unit',
    self: 'yourself',
    source: expandBattleTemplate('the caster'),
    guarded: 'the guarded ally',
    reflected: 'the copied ally',
    attacker: 'the attacker',
    victim: 'the victim',
  };
  if (['self', 'source', 'guarded', 'reflected', 'linked', 'attacker', 'victim'].includes(group.target))
    return expandBattleTemplate(labels[group.target]);
  const targetLabel = group.creation
    ? multiple
      ? group.familyLabel
        ? expandBattleTemplate(group.familyLabel)
        : expandBattleTemplate('{creation} summons', { creation: expandBattleTemplate(group.creation.displayName ?? group.creation.name) })
      : expandBattleTemplate(group.creation.displayName ?? group.creation.name)
    : group.familyLabel
      ? expandBattleTemplate(group.familyLabel)
    : group.school
      ? expandBattleTemplate('{school} {targets}', {
          school: expandBattleTemplate(group.school.charAt(0).toUpperCase() + group.school.slice(1)),
          targets: expandBattleTemplate(labels[group.target]),
        })
      : expandBattleTemplate(labels[group.target]);
  const targets =
    (options.header || group.target === 'enemy') &&
    (group.type === undefined || group.type === 'individual')
      ? targetLabel
      : expandBattleTemplate('<name>{range}</name> {targets}', {
          range: expandBattleTemplate(battleRangeLabels[group.range]),
          targets: targetLabel,
        });
  if (group.type === undefined || group.type === 'individual') {
    const selection = options.selection
      ? (group.selection ?? 'closest')
      : group.selection === 'random'
        ? 'random'
        : undefined;
    if (
      group.target === 'selfOrAlly' &&
      group.count === 1 &&
      typeof selection === 'object' &&
      !options.header
    ) {
      return expandBattleTemplate(
        selection.lowest !== undefined
          ? 'yourself or the {target} with the lowest {metric} within <name>{range}</name> range'
          : 'yourself or the {target} with the highest {metric} within <name>{range}</name> range',
        {
          target: targetLabel,
          range: expandBattleTemplate(battleRangeLabels[group.range]),
          metric: describeBattleTargetMetric(selection.lowest ?? selection.highest),
        },
      );
    }
    const adjective =
      selection === 'random'
        ? 'random'
        : selection === 'closest'
          ? options.header || group.target === 'enemy'
            ? 'nearest'
            : 'closest'
          : selection === 'furthest'
            ? 'furthest'
            : '';
    const selectedTargets = adjective
      ? expandBattleTemplate('{selection} {targets}', { selection: expandBattleTemplate(adjective), targets })
      : targets;
    let recipients =
      group.count > 1
        ? expandBattleTemplate('up to {amount} {targets}', {
            amount: asAmount(group.count),
            targets: selectedTargets,
          })
        : options.header
          ? selectedTargets
          : selection === 'closest' || selection === 'furthest' || typeof selection === 'object'
            ? expandBattleTemplate('the {targets}', { targets: selectedTargets })
            : expandBattleTemplate(
                '{article} {targets}',
                {
                  article: /^[aeiou]/i.test(selectedTargets.replace(/<[^>]*>/g, '').trim())
                    ? 'an'
                    : 'a',
                  targets: selectedTargets,
                },
              );
    if (group.target === 'selfOrAlly' && group.count === 1)
      recipients = expandBattleTemplate(options.header ? 'Self or {target}' : 'yourself or {target}', {
        target: recipients,
      });
    if (typeof selection === 'object') {
      const metric = selection.lowest ?? selection.highest;
      const metricLabel = describeBattleTargetMetric(metric);
      recipients =
        selection.lowest !== undefined
          ? expandBattleTemplate('{targets} with the lowest {metric}', {
              targets: recipients,
              metric: metricLabel,
            })
          : expandBattleTemplate('{targets} with the highest {metric}', {
              targets: recipients,
              metric: metricLabel,
            });
    } else if (selection === 'backline')
      recipients = expandBattleTemplate('{targets} in the back line', { targets: recipients });
    else if (selection === 'preparing')
      recipients = expandBattleTemplate('{targets} preparing an art', { targets: recipients });
    return options.header || group.target === 'enemy'
      ? expandBattleTemplate('{targets} within <name>{range}</name> range', {
          targets: recipients,
          range: expandBattleTemplate(battleRangeLabels[group.range]),
        })
      : recipients;
  }
  if (!('center' in group)) return targets;
  if (options.field && group.center === 'source')
    return expandBattleTemplate('all {targets} within the field', { targets: targetLabel });
  const center =
    group.center === 'self'
      ? expandBattleTemplate('you')
      : group.center === 'source'
        ? group.origin === 'selectedSummon'
          ? art?.targetting.target === 'owned' && art.targetting.creation
            ? expandBattleTemplate(
                'count' in art.targetting && art.targetting.count > 1
                  ? 'each selected <name>{creation}</name>'
                  : 'your <name>{creation}</name>',
                {
                  creation: expandBattleTemplate(art.targetting.creation.displayName ?? art.targetting.creation.name),
                },
              )
            : expandBattleTemplate('the selected summon')
          : (options.sourceLabel ?? expandBattleTemplate('the source'))
        : art && (art.targetting.type === undefined || art.targetting.type === 'individual')
          ? art.targetting.target === 'self' || art.targetting.count === 1
            ? expandBattleTemplate('the target')
            : expandBattleTemplate('each of {targets}', {
                targets: describeBattleRecipients(art.targetting),
              })
          : expandBattleTemplate('each selected target');
  if (group.type === 'circle')
    return expandBattleTemplate(
      group.center === 'self'
        ? 'all {targets} within <name>{range}</name> range'
        : 'all {targets} within <name>{range}</name> range of {center}',
      {
        targets: targetLabel,
        range: expandBattleTemplate(battleRangeLabels[group.range]),
        center,
      },
    );
  if (group.type === 'cone')
    return expandBattleTemplate('all {targets} in a <num>{angle} degrees</num> cone from {center}', {
      targets,
      angle: group.angle,
      center,
    });
  return expandBattleTemplate('all {targets} in a line from {center} with <name>{width}</name> width', {
    targets,
    center,
    width: expandBattleTemplate(battleRangeLabels[group.width]),
  });
}

function describeBattleStatAmount(stat: BattleStat, scaling: Scaling, scope: LazyScope): string {
  const amount = evaluateScaling(
    scaling.keepEqnForTooltip ? scaling : { ...scaling, eqn: undefined },
    scope,
    1,
  );
  const percentage = percentageBattleStats.has(stat);
  return `<num>${amount > 0 ? '+' : ''}${formatNumber(amount)}${percentage ? '%' : ''}</num>`;
}

function battleAdditiveStackBonus(amount: Scaling,
): { buff: BattleBuff; value: number } | undefined {
  const equation = amount.additiveEqn?.trim();
  if (!equation) return;
  const product = /^(\d+(?:\.\d+)?)\s*\*\s*([a-zA-Z]\w*)$/.exec(equation);
  const source = product?.[2] ?? equation;
  const buff = battleBuffMap[source] ??
    Object.values(battleBuffMap).find((entry) => flag(entry.name) === source);
  if (buff) return { buff, value: product ? Number(product[1]) : 1 };
}

/** Keep the base duration separate from the stack-scaling rule beneath it. */
function describeBattleDuration(amount: Scaling, scope: LazyScope): string {
  const scalingDescribedSeparately =
    amount.customScaling && battleBuffMap[amount.customScaling.scaling];
  const additive = battleAdditiveStackBonus(amount);
  const base = {
    ...amount,
    customScaling: scalingDescribedSeparately ? undefined : amount.customScaling,
    additiveEqn: additive ? undefined : amount.additiveEqn,
  };
  return formatNumber(evaluateScaling(base, scope, 1));
}

function describeBattleScalingBonus(
  amount: Scaling,
  scope: LazyScope,
  duration = false,
  durationLabel = 'Duration',
): string {
  const scaling = amount.customScaling;
  const additive = battleAdditiveStackBonus(amount);
  const buff = additive?.buff ?? (scaling && battleBuffMap[scaling.scaling]);
  if (!buff) return '';
  const maximum = amount.max
    ? expandBattleTemplate(duration ? ', up to <num>{amount}s</num>' : ', up to <num>{amount}</num> damage per hit', {
        amount: formatNumber(evaluateScaling(amount.max, scope, 1)),
      })
    : '';
  return expandBattleTemplate(
    additive
      ? duration
        ? '{duration} increases by <num>{bonus}s</num> per stack of <name>{buff}</name>{maximum}.'
        : 'Damage increases by <num>{bonus}</num> per stack of <name>{buff}</name>{maximum}.'
      : duration
        ? '{duration} increases by <num>{bonus}%</num> per stack of <name>{buff}</name>{maximum}.'
        : 'Damage increases by <num>{bonus}%</num> per stack of <name>{buff}</name>{maximum}.',
    {
      bonus: formatNumber(additive?.value ?? (scaling?.multiplier ?? 0) * 100),
      duration: expandBattleTemplate(durationLabel),
      buff: expandBattleTemplate(buff.displayName ?? buff.name),
      maximum,
    },
  );
}

export function describeBattleEffects(
  effects: BattleArtEffect[],
  initialScope: LazyScope,
  options: BattleEffectDescriptionOptions = {},
  depth = 0,
): string[] {
  if (depth > 4) return [];
  // Project immediate self grants in order, as the engine does before subsequent effects.
  let grants: Record<string, number> = {};
  const scopes = effects.map((effect) => {
    const values = grants;
    const scope: LazyScope = {
      get: (key) => values[key] ?? initialScope.get(key),
      getObject: (key) => initialScope.getObject(key),
    };
    if (
      effect.kind === 'createBuff' &&
      effect.buff.canStack &&
      !effect.condition &&
      !effect.delay &&
      !effect.travelTime &&
      (effect.targetting === 'self' ||
        (effect.targetting === undefined &&
          (options.targetting ?? options.art?.targetting)?.target === 'self'))
    ) {
      const stacks = (scope.get(effect.buff.name) ?? 0) + evaluateScaling(effect.amount, scope, 1);
      const capped = effect.buff.maxStacks
        ? Math.min(stacks, evaluateScaling(effect.buff.maxStacks, scope, 1))
        : stacks;
      grants = {
        ...grants,
        [effect.buff.name]: capped,
        [flag(effect.buff.name)]: capped,
      };
    }
    return scope;
  });
  // Like technique templates, collect clauses first and punctuate their sentence once.
  const parts = effects.flatMap((effect, index,
    ): {
    text: string;
    clause: boolean;
    breakBefore?: boolean;
  }[] => {
    const scope = scopes[index];
    const targetting = options.targetting ?? options.art?.targetting;
    const group = targetting
      ? getBattleTargetGroup(
          { name: options.art?.name ?? 'effect', targetting },
          getBattleEffectTargetting(effect),
        )
      : undefined;
    const target = group?.target ?? options.target;
    const rootTarget = options.targetInHeader && getBattleEffectTargetting(effect) === undefined;
    if (
      (effect.kind === 'createBuff' || effect.kind === 'copyBuff') &&
      (effect.buff.canStack ||
        effect.buff.tooltip ||
        effect.buff.intervalEffects?.length ||
        effect.buff.triggeredEffects?.length) &&
      options.addDetail
    ) {
      const related: BattleEffectDetail[] = [];
      const detail = describeBattleBuff(effect.buff, scope, (entry) => related.push(entry), depth);
      detail.stacks = scope.get(effect.buff.name) ?? (effect.kind === 'createBuff' ? evaluateScaling(effect.amount, scope, 1) : 1);
      options.addDetail(detail);
      related.forEach(options.addDetail);
    }
    if (
      (effect.kind === 'createBuff' || effect.kind === 'copyBuff') &&
      options.addDetail &&
      !effect.buff.canStack &&
      battleBuffHasDamageReduction(effect.buff)
    )
      options.addDetail(describeDamageReductionDetail(effect.buff.icon));
    if (effect.kind === 'detonateBuff' && battleBuffMap[effect.buff] && options.addDetail)
      options.addDetail(describeBattleBuff(battleBuffMap[effect.buff], scope, options.addDetail, depth));
    if (effect.kind === 'convertResource' && battleBuffMap[effect.source] && options.addDetail) {
      const related: BattleEffectDetail[] = [];
      options.addDetail(
        describeBattleBuff(battleBuffMap[effect.source], scope, (entry) => related.push(entry), depth),
      );
      related.forEach(options.addDetail);
    }
    if (effect.kind === 'consumeSummon' && effect.replacement && options.addDetail)
      options.addDetail(describeBattleSummon({
        kind: 'summon', ...effect.replacement, amount: { value: 1, stat: undefined },
      }, scope, options, depth));
      if (effect.kind === 'summon' && options.addDetail)
        options.addDetail(describeBattleSummon(effect, scope, options, depth));
    if (effect.tooltip)
      return [
        {
          text: resolveBattleTooltip(effect.tooltip, [effect], scope),
          clause: false,
        },
      ];
    const number = (scaling: Scaling) => asAmount(evaluateScaling(scaling, scope, 1));
    const name = (key: string) =>
      `<name>${expandBattleTemplate(battleBuffMap[key]?.displayName ?? battleBuffMap[key]?.name ?? key)}</name>`;
    const duration =
      'duration' in effect && effect.duration
        ? effect.kind === 'stun'
          ? describeBattleDuration(effect.duration, scope)
          : formatNumber(evaluateScaling(effect.duration, scope, 1))
        : '';
    const recipients =
      group &&
      !rootTarget &&
      ((group.type && group.type !== 'individual') ||
        (group.target === 'enemy' && getBattleEffectTargetting(effect) !== undefined) ||
        (group.target !== 'self' &&
          (group.type === undefined || group.type === 'individual') &&
          group.count > 1) ||
        (target && ['ally', 'selfOrAlly', 'owned', 'guarded', 'reflected', 'linked'].includes(target)))
        ? describeBattleRecipients(group, targetting ? { targetting } : options.art, {
            field: options.field,
            selection: !!options.targetInHeader,
              sourceLabel: options.sourceLabel,
            })
        : '';
    const previous = effects[index - 1];
    const returnsToSummon =
      rootTarget &&
      group?.target === 'owned' &&
      previous !== undefined &&
      targetting !== undefined &&
      getBattleTargetGroup(
        { name: options.art?.name ?? 'effect', targetting },
        getBattleEffectTargetting(previous),
      ).origin === 'selectedSummon';
    const sharedTargets =
      previous !== undefined &&
      ['damage', 'heal', 'barrier', 'createBuff', 'stun', 'cleanse', 'finisherQi', 'move',
        ].includes(
        effect.kind) &&
      (previous.kind === 'damage'
        ? !previous.hits && !previous.chain
        : previous.kind === 'createBuff'
          ? previous.buff.canStack || !!options.addDetail
          : previous.kind === 'move'
            ? previous.mode === 'pull' && !previous.field
          : ['heal', 'barrier', 'stun', 'cleanse', 'finisherQi'].includes(previous.kind)) &&
      getBattleEffectTargetting(previous) === getBattleEffectTargetting(effect) &&
      !previous.tooltip &&
      !previous.condition &&
      !previous.delay &&
      !previous.travelTime &&
      !previous.maxPerRecipient &&
      !effect.condition &&
      !effect.delay &&
      !effect.travelTime &&
      !effect.maxPerRecipient &&
      (!group?.origin || group.origin === 'selectedSummon') &&
      !group?.withinField;
    const targetingSuffix =
      returnsToSummon
        ? group?.target === 'owned' && group.creation
          ? expandBattleTemplate(' to your <name>{creation}</name>', {
              creation: expandBattleTemplate(group.creation.displayName ?? group.creation.name),
            })
          : expandBattleTemplate(' to the selected summon')
        : recipients && !sharedTargets
          ? expandBattleTemplate(' to {targets}', { targets: recipients })
          : '';
    const perStack =
      options.perStack && 'amount' in effect && effect.amount.scaling === 'stacks'
        ? expandBattleTemplate(' per stack')
        : '';
    let line = '';
    let clause = false;
    let fieldInAux = false;
    switch (effect.kind) {
      case 'damage':
        clause = !effect.hits && !effect.chain;
        line = expandBattleTemplate(
          options.incoming || (target === 'self' && !options.targetting)
            ? 'take {amount} {type} damage{perStack}'
            : 'deal {amount} {type} damage{perStack}{targeting}',
          {
            amount: number(effect.amount),
            type: effect.damageType && effect.damageType !== 'normal' ? expandBattleTemplate(effect.damageType) : '',
            targeting: targetingSuffix,
            perStack,
          },
        ).replace('  ', ' ');
        if (effect.hits && (
          evaluateScaling(effect.hits, scope, 1) > 1 || battleAdditiveStackBonus(effect.hits)
        )) {
          const extraHits = battleAdditiveStackBonus(effect.hits);
          const hits = extraHits
            ? expandBattleTemplate('Hit {base} times, plus {amount} per stack of <name>{buff}</name>', {
                base: number({ ...effect.hits, additiveEqn: undefined }),
                amount: asAmount(extraHits.value),
                buff: expandBattleTemplate(extraHits.buff.displayName ?? extraHits.buff.name),
              })
            : evaluateScaling(effect.hits, scope, 1) === 1
              ? expandBattleTemplate('Hit once')
              : expandBattleTemplate('Hit {hits} times', { hits: number(effect.hits) });
          line = expandBattleTemplate(
            target === 'self' && !options.targetting
              ? 'Take {amount} {type} damage{perStack} per hit. {hits}, <num>{interval}s</num> apart.'
              : 'Deal {amount} {type} damage{perStack}{targeting} per hit. {hits}, <num>{interval}s</num> apart.',
            {
              amount: number(effect.amount),
              type: effect.damageType && effect.damageType !== 'normal' ? expandBattleTemplate(effect.damageType) : '',
              hits,
              interval: formatNumber(effect.interval ?? 0),
              targeting: targetingSuffix,
              perStack,
            },
          ).replace('  ', ' ');
        }
        if (effect.chain) {
          const jumpGroup =
            targetting &&
            getBattleTargetGroup(
              { name: options.art?.name ?? 'effect', targetting },
              effect.chain.targetting,
            );
          const jumps = effect.chain.jumps;
          const additiveBuff = jumps.additiveEqn ? battleBuffMap[jumps.additiveEqn] : undefined;
          const sourceBuff = additiveBuff ??
            (jumps.customScaling ? battleBuffMap[jumps.customScaling.scaling] : undefined);
          const perStack = additiveBuff ? 1 : jumps.value * (jumps.customScaling?.multiplier ?? 0);
          line = expandBattleTemplate(
            sourceBuff
              ? '{damage}, then chain to another target within <name>{range}</name> range. Each chain deals <num>{falloff}%</num> less damage. This can happen {jumps} times, plus {perStack} per stack of <name>{buff}</name>.'
              : '{damage}, then chain to another target within <name>{range}</name> range. Each chain deals <num>{falloff}%</num> less damage. This can happen {jumps} times.',
            {
              damage: line,
              range: jumpGroup && 'range' in jumpGroup ? expandBattleTemplate(battleRangeLabels[jumpGroup.range]) : '',
              falloff: ((1 - effect.chain.damageMultiplier) * 100).toLocaleString(
                getGlobalLanguage(),
                { maximumFractionDigits: 2 },
              ),
              jumps: sourceBuff ? asAmount(jumps.value) : number(jumps),
              perStack: asAmount(perStack),
              buff: sourceBuff ? expandBattleTemplate(sourceBuff.displayName ?? sourceBuff.name) : '',
            },
          );
        }
        break;
      case 'damageSelf': {
        clause = true;
        const maxHealth =
          effect.amount.stat === 'maxhp' && !effect.amount.eqn && !effect.amount.scaling;
        const amount = maxHealth
          ? asAmount(`${formatNumber(effect.amount.value * 100)}%`)
          : number(effect.amount);
        line =
          effect.damageType === 'true'
            ? expandBattleTemplate(
                maxHealth
                  ? 'lose {amount} of max health as <name>True Damage</name>'
                  : 'lose {amount} health as <name>True Damage</name>',
                { amount },
              )
            : expandBattleTemplate(
                maxHealth
                  ? effect.damageType && effect.damageType !== 'normal'
                    ? 'take damage equal to {amount} of max health as {type} damage'
                    : 'take damage equal to {amount} of max health'
                  : 'take {amount} {type} damage',
                {
                  amount,
                  type:
                    effect.damageType && effect.damageType !== 'normal' ? expandBattleTemplate(effect.damageType) : '',
                },
              ).replace('  ', ' ');
        break;
      }
      case 'heal': {
        clause = !(
          recipients &&
          group &&
          group.target !== 'self' &&
          (group.type === undefined || group.type === 'individual') &&
          typeof group.selection === 'object'
        );
        const maxHealth =
          effect.amount.stat === 'maxhp' &&
          !effect.amount.eqn &&
          !effect.amount.additiveEqn &&
          !effect.amount.customScaling;
        const maximum = effect.amount.max;
        const maxHealthCap =
          maximum?.stat === 'maxhp' &&
          !maximum.eqn &&
          !maximum.additiveEqn &&
          !maximum.customScaling;
        const percentageScope: LazyScope = {
          get: (key) => (key === 'maxhp' ? 100 : scope.get(key)),
          getObject: scope.getObject,
        };
        const percentage = (amount: Scaling) =>
          asAmount(`${formatNumber(evaluateScaling(amount, percentageScope, 1))}%`);
        const showPercentage = maxHealth && (!maximum || maxHealthCap);
        const limit = maximum
          ? expandBattleTemplate(' (maximum {amount})', {
              amount: showPercentage ? percentage(maximum) : number(maximum),
            })
          : '';
        line = expandBattleTemplate(
          showPercentage
            ? 'restore {amount} of max health{perStack}{targeting}{limit}'
            : 'restore {amount} health{perStack}{targeting}{limit}',
          {
            amount: showPercentage ? percentage(effect.amount) : number(effect.amount),
            targeting: targetingSuffix,
            perStack,
            limit,
          },
        );
        if (effect.overhealBarrier) {
          line = finalizeTooltipText(line) + ' ' + expandBattleTemplate('Excess healing becomes Barrier.');
          clause = false;
        }
        break;
      }
      case 'barrier':
        clause = true;
        line = expandBattleTemplate('restore {amount} barrier{perStack}{targeting}{limit}', {
          amount: number(effect.amount),
          targeting:
            target === 'self' && !rootTarget && targetting?.target !== 'self'
              ? expandBattleTemplate(' to yourself')
              : targetingSuffix,
          perStack,
          limit: effect.amount.max
            ? expandBattleTemplate(' (maximum {amount})', { amount: number(effect.amount.max) })
            : '',
        });
        break;
      case 'command':
        line = expandBattleTemplate('Command {targets} to immediately use their Martial Art.', {
          targets: recipients || expandBattleTemplate('the selected summon'),
        });
        break;
      case 'equalizeHealth': {
        const partner = targetting?.named?.[effect.with];
        const description = partner && options.art
          ? describeBattleArtTargetting({ ...options.art, targetting: partner })
              .replace(expandBattleTemplate('Target: '), '').replace(/\.$/, '')
          : expandBattleTemplate('the other selected enemy');
        line = expandBattleTemplate('Redistribute health between the target and {partner} so both have the same health percentage.', {
          partner: description.charAt(0).toLowerCase() + description.slice(1),
        });
        break;
      }
      case 'transferHealth': {
        const recipient = targetting?.named?.[effect.to];
        const description = recipient && options.art
          ? describeBattleArtTargetting({ ...options.art, targetting: recipient }).replace(expandBattleTemplate('Target: '), '').replace(/\.$/, '')
          : expandBattleTemplate('the selected ally');
        line = expandBattleTemplate('Transfer up to {amount} health from the target to {recipient}, stopping when their health percentages match.', {
          amount: number(effect.amount), recipient: description.charAt(0).toLowerCase() + description.slice(1),
        });
        break;
      }
      case 'copyBuff':
        line = expandBattleTemplate("Copy the target's <name>{buff}</name> stacks onto {targets}.", { buff: expandBattleTemplate(effect.buff.displayName ?? effect.buff.name), targets: recipients || expandBattleTemplate('the selected enemies') });
        break;
      case 'grantResource':
        clause = true;
        line = expandBattleTemplate('grant {amount} <name>{resource}</name>{targeting}', {
          amount: number(effect.amount), resource: effect.resource, targeting: targetingSuffix,
        });
        break;
      case 'sequence':
        line = describeBattleEffects(effect.effects, scope, {
          ...options, targetting: effect.asCaster ? { target: 'self', named: targetting?.named } : targetting,
        }, depth + 1).join(' ');
        break;
      case 'martialResource':
        clause = true;
        line = expandBattleTemplate(effect.mode === 'drain'
          ? 'remove up to {amount} Martial resource [[{count} | 1 : stack | stacks]]{targeting}'
          : 'grant {amount} additional martial resource [[{count} | 1 : stack | stacks]]{targeting}', {
          amount: number(effect.amount), count: evaluateScaling(effect.amount, scope, 1),
          targeting: effect.mode === 'drain' && recipients
            ? expandBattleTemplate(' from {targets}', { targets: recipients }) : targetingSuffix,
        });
        break;
      case 'finisherQi':
        clause = true;
        line = expandBattleTemplate(
          effect.transfer
            ? 'transfer {amount} Finisher Qi{targeting}'
            : 'grant {amount} Finisher Qi{targeting}',
          { amount: number(effect.amount), targeting: targetingSuffix },
        );
        break;
      case 'createBuff': {
        if (effect.buff.canStack) {
          clause = true;
          const additive = battleAdditiveStackBonus(effect.amount);
          const count = evaluateScaling(
            additive ? { ...effect.amount, additiveEqn: undefined } : effect.amount,
            scope,
            1,
          );
          const bonus = additive
            ? expandBattleTemplate(' plus {amount} per stack of <name>{buff}</name>', {
                amount: asAmount(additive.value),
                buff: expandBattleTemplate(additive.buff.displayName ?? additive.buff.name),
              })
            : '';
          const resource = effect.buff;
          const self = target === 'self' || target === 'source';
          if (resource.inscription) {
            line = expandBattleTemplate(count === 1 ? 'place {amount} {resource} on {targets}' : 'place {amount} stacks of {resource} on {targets}', {
              amount: asAmount(count),
              resource: `<name>${expandBattleTemplate(resource.displayName ?? resource.name)}</name>`,
              targets: self ? expandBattleTemplate('yourself') : sharedTargets ? expandBattleTemplate('them') : rootTarget ? expandBattleTemplate('the target') : recipients || expandBattleTemplate('the target'),
            });
            break;
          }
          line = expandBattleTemplate(
            self
              ? count === 1
                ? 'gain {amount} stack of {resource}{bonus}{perStack}'
                : 'gain {amount} stacks of {resource}{bonus}{perStack}'
              : count === 1
                ? target === 'enemy'
                  ? 'inflict {amount} stack of {resource}{bonus}{targeting}{perStack}'
                  : 'apply {amount} stack of {resource}{bonus}{targeting}{perStack}'
                : target === 'enemy'
                  ? 'inflict {amount} stacks of {resource}{bonus}{targeting}{perStack}'
                  : 'apply {amount} stacks of {resource}{bonus}{targeting}{perStack}',
            {
              amount: asAmount(count),
              resource: `<name>${expandBattleTemplate(resource.displayName ?? resource.name)}</name>`,
              bonus,
              targeting:
                rootTarget || sharedTargets
                  ? ''
                  : target === 'enemy'
                    ? expandBattleTemplate(' on {targets}', { targets: recipients || expandBattleTemplate('the target') })
                    : targetingSuffix || expandBattleTemplate(' to the target'),
              perStack,
            },
          );
          break;
        }
        const buff = effect.buff;
        const buffOptions = {
          ...options,
          buff,
          targetting: buff.targetting ?? options.targetting,
        };
        const state: Record<string, number> = { ...buff.additionalVariables };
        for (const [key, scaling] of Object.entries(effect.initialState ?? {}))
          state[key] = evaluateScaling(scaling, scope, 1);
        const statusScope: LazyScope = {
          get: scope.get,
          getObject: (key) => (key === 'status' ? state : scope.getObject(key)),
        };
        const lines = [
          expandBattleTemplate(
            target === 'enemy'
              ? buff.duration
                ? 'inflict {status}{targeting} for <num>{duration}s</num>'
                : 'inflict {status}{targeting}'
              : buff.duration
                ? 'apply {status}{targeting} for <num>{duration}s</num>'
                : 'apply {status}{targeting}',
            {
              status: `<name>${expandBattleTemplate(buff.displayName ?? buff.name)}</name>`,
              duration: buff.duration ? describeBattleDuration(buff.duration, scope) : '',
              targeting:
                target === 'enemy' && recipients && !sharedTargets
                  ? expandBattleTemplate(' on {targets}', { targets: recipients })
                  : targetingSuffix,
            },
          ),
        ];
        lines.push(...describeBattleStats(buff.stats, statusScope));
        if (buff.ownedStats)
          for (const [stat, scaling] of Object.entries(buff.ownedStats.stats)) {
            if (!isBattleStat(stat)) throw new Error('Unknown battle stat: ' + stat);
            lines.push(describeBattleStat(stat, scaling, statusScope, expandBattleTemplate(buff.ownedStats.label)));
          }
        if (buff.duration) {
          const bonus = describeBattleScalingBonus(buff.duration, scope, true);
          if (bonus) lines.push(bonus);
        }
        if (effect.linked) lines.push(expandBattleTemplate('Affected units share progress.'));
        if (state.pulses !== undefined)
          lines.push(
            expandBattleTemplate('Can trigger {amount} times.', {
              amount: asAmount(state.pulses),
            }),
          );
        if (buff.tooltip)
          lines.push(
            resolveBattleTooltip(
              buff.tooltip,
              [
                ...(buff.intervalEffects ?? []).flatMap((entry) => entry.effects),
                ...(buff.triggeredEffects ?? []).flatMap((entry) => entry.effects),
              ],
              statusScope,
            ),
          );
        for (const periodic of buff.tooltip ? [] : (buff.intervalEffects ?? []))
          lines.push(
            expandBattleTemplate(periodic.once ? 'After <num>{interval}s</num>, {effects}' : 'Every <num>{interval}s</num>, {effects}', {
              interval: formatNumber(periodic.interval),
              effects: describeBattleEffects(
                periodic.effects,
                statusScope,
                buffOptions,
                depth + 1,
              ).join(' ').replace(/^./, (letter) => letter.toLowerCase()),
            }),
          );
        for (const trigger of buff.tooltip ? [] : (buff.triggeredEffects ?? [])) {
          const response = describeBattleEffects(
            trigger.effects,
            statusScope,
            buffOptions,
            depth + 1,
          );
          const removesSelf = trigger.effects.some(
            (entry) => entry.kind === 'removeStatus' && entry.status === buff.name,
          );
          if (removesSelf) response.push(expandBattleTemplate('Then, remove this effect.'));
          let triggerLabel = trigger.every && trigger.trigger === 'martialReleased'
            ? expandBattleTemplate('Every <num>{count}</num> Martial attacks', { count: trigger.every })
            : expandBattleTemplate(battleTriggerLabels[trigger.trigger] ?? trigger.trigger);
          if (
            trigger.condition?.kind === 'condition' &&
            trigger.condition.condition === 'status.pulses <= 0'
          )
            triggerLabel = expandBattleTemplate('After the final trigger');
          if (
            state.threshold !== undefined &&
            trigger.condition?.kind === 'condition' &&
            trigger.condition.condition.includes('status.progress >= status.threshold')
          ) {
            triggerLabel = expandBattleTemplate(
              trigger.trigger === 'directHitTaken'
                ? 'After taking {amount} direct hits'
                : trigger.condition.condition.includes('event.independentCurse')
                  ? 'After taking {amount} total direct or curse damage'
                  : 'After taking {amount} total direct damage',
              { amount: asAmount(state.threshold) },
            );
          }
          if (response.length)
            lines.push(
              describeBattleTrigger(triggerLabel, response.join(' ')));
        }
        if (options.addDetail) {
          options.addDetail({
            name: buff.name,
            title: buff.displayName ?? buff.name,
            icon: buff.icon,
            lines: lines.slice(1),
            kind: 'buff',
            canStack: buff.canStack,
          });
          line = lines[0];
          clause = true;
          break;
        }
        return lines.map((text) => ({ text, clause: false }));
      }
      case 'consumeBuff':
        if (effect.buff === 'self') {
          clause = true;
          line = expandBattleTemplate(
            evaluateScaling(effect.amount, scope, 1) === 1 ? 'lose {amount} stack' : 'lose {amount} stacks',
            { amount: number(effect.amount) },
          );
          break;
        }
        line = expandBattleTemplate('Consume up to {amount} {resource}.', {
          amount: number(effect.amount),
          resource: name(effect.buff),
        });
        break;
      case 'detonateBuff':
        line = expandBattleTemplate(
          'Consume all {buff} stacks on {targets}. Deal {base} damage plus {amount} per stack consumed from each enemy.',
          {
            buff: name(effect.buff),
            targets: recipients || expandBattleTemplate('the target'),
            base: number(effect.baseDamage),
            amount: number(effect.amount),
          },
        );
        break;
      case 'transferBarrier': {
        const recipientGroup =
          targetting && getBattleTargetGroup(
            { name: options.art?.name ?? 'effect', targetting }, effect.to,
          );
        const multiple = group && (
          group.type === 'all' || group.type === 'circle' || group.type === 'line' ||
          group.type === 'cone' || (group.target !== 'self' && group.count > 1)
        );
        line = expandBattleTemplate(
          multiple
            ? 'Drain up to {amount} <name>Barrier</name> per enemy from {targets} and distribute it among {allies}.'
            : 'Drain up to {amount} <name>Barrier</name> from {targets} and distribute it among {allies}.',
          {
            amount: number(effect.amount),
            targets: recipients || expandBattleTemplate('the target'),
            allies: recipientGroup
              ? describeBattleRecipients(recipientGroup, options.art, { selection: true })
              : expandBattleTemplate('allies'),
          },
        );
        break;
      }
      case 'consumeSummon':
        if (effect.replacement) {
          line = expandBattleTemplate('Combine <num>{amount}</num> {sources} into <num>1</num> <name>{replacement}</name>.', {
            amount: effect.minimum,
            sources: group?.target === 'owned' && group.familyLabel
              ? `<name>${expandBattleTemplate(group.familyLabel)}</name>`
              : group?.target === 'owned' && group.creation
                ? expandBattleTemplate('<name>{creation}</name> summons', {
                    creation: expandBattleTemplate(group.creation.displayName ?? group.creation.name),
                  })
                : expandBattleTemplate('summons'),
            replacement: expandBattleTemplate(effect.replacement.unit.displayName ?? effect.replacement.unit.name),
          });
          line += ' ' + expandBattleTemplate('Maximum <num>{amount}</num> active.', {
            amount: effect.replacement.maxActive,
          });
        } else {
          const detonation = describeBattleEffects(effect.effects ?? [], scope, {
            ...options, targetInHeader: false, sourceLabel: expandBattleTemplate('the explosion'),
          }, depth + 1).join(' ');
          line = expandBattleTemplate('Each selected {unit} explodes to {effects}', {
            unit: group?.target === 'owned' && group.creation
              ? `<name>${expandBattleTemplate(group.creation.displayName ?? group.creation.name)}</name>`
              : expandBattleTemplate('summon'),
            effects: detonation.replace(/^./, letter => letter.toLowerCase()),
          });
        }
        break;
      case 'convertResource':
        line = expandBattleTemplate('Convert {amount} {source} into {output} {resource}.', {
          amount: number(effect.amount),
          source: name(effect.source),
          output: number(effect.output),
          resource: name(effect.resource),
        });
        break;
      case 'stun':
        clause = true;
        line = expandBattleTemplate('stun {targets} for <num>{duration}s</num>', {
          targets:
            (sharedTargets && recipients) ||
            (rootTarget &&
              group &&
              ((group.type !== undefined && group.type !== 'individual') ||
                (group.target !== 'self' &&
                  (group.type === undefined || group.type === 'individual') &&
                  group.count > 1)))
              ? expandBattleTemplate('them')
              : recipients || expandBattleTemplate(target === 'self' ? 'yourself' : 'the target'),
          duration,
        });
        break;
      case 'move':
        if (effect.mode === 'pull' && effect.field) {
          line = expandBattleTemplate('Pull targets toward the center of your {field} field.', {
            field: name(effect.field),
          });
          break;
        }
        if (effect.mode === 'pull') {
          clause = true;
          line = expandBattleTemplate('pull {targets} toward {source}', {
            targets: sharedTargets ? expandBattleTemplate('them') : recipients || expandBattleTemplate(rootTarget ? 'them' : 'the target'),
              source: options.sourceLabel ?? expandBattleTemplate('you'),
          });
          break;
        }
        line = expandBattleTemplate(
          {
            shiftField: 'Move your field toward the target.',
            jumpToEnemy: 'Leap toward an enemy.',
            flank: 'Move behind the target.',
            retreat: 'Retreat from enemies.',
            dash: 'Dash toward the target.',
            pull: 'Pull the target toward you.',
            knockback: 'Knock back the target.',
          }[effect.mode],
        );
        break;
      case 'summon': {
          const placement =
            group?.target === 'self'
              ? expandBattleTemplate('near yourself')
              : !rootTarget && recipients
                ? expandBattleTemplate('near {targets}', { targets: recipients })
                : expandBattleTemplate('near the target');
          line = expandBattleTemplate('Summon {amount} {unit} {placement}. Maximum {maximum} active.', {
          amount: number(effect.amount),
          unit: `<name>${expandBattleTemplate(effect.unit.displayName ?? effect.unit.name)}</name>`,
            placement,
          maximum: asAmount(effect.maxActive),
        });
        if (effect.duration) line += ' ' + expandBattleTemplate('Lasts <num>{duration}s</num>.', { duration });
        if (effect.rebuildDelay)
          line +=
            ' ' +
            expandBattleTemplate('Can be resummoned <num>{delay}s</num> after it is defeated.', {
              delay: formatNumber(effect.rebuildDelay),
            });
        break;
        }
        case 'upgradeSummon':
        line = expandBattleTemplate('Permanently improve the selected summon: {stats}.', {
          stats: Object.entries(effect.stats)
            .map(([stat, scaling]) =>
              expandBattleTemplate('{stat}: +{amount}', {
                stat: expandBattleTemplate(isBattleStat(stat) ? battleStatLabels[stat] : 'Movement Speed'),
                amount: number(scaling),
              }),
            )
            .join(', '),
        });
        break;
      case 'markTarget':
        clause = true;
        line = expandBattleTemplate('mark the target');
        break;
      case 'field':
        if (options.addDetail) {
          fieldInAux = true;
          clause = true;
          const title = effect.name ?? tr('Field');
          const lines = [
            effect.duration
              ? expandBattleTemplate('Duration: <num>{duration}</num> seconds', { duration })
              : expandBattleTemplate(
                  effect.endsOnSourceDefeat
                    ? 'Duration: Until the caster is defeated'
                    : 'Duration: Until battle end',
                ),
          ];
          const tickEffects = describeBattleEffects(
            effect.effects,
            scope,
            {
              ...options,
              field: true,
              targetInHeader: false,
              targetting: getBattleFieldTargetting(effect),
            },
            depth + 1,
          ).join(' ');
          lines.push(
            expandBattleTemplate('Every <num>{interval}s</num>, {effects}', {
              interval: formatNumber(effect.interval),
              effects: tickEffects.charAt(0).toLowerCase() + tickEffects.slice(1),
            }),
          );
          if (effect.growth) lines.push(expandBattleTemplate('It grows over time.'));
          if (effect.followsCaster) lines.push(expandBattleTemplate('It moves with you.'));
          if (effect.tracking)
            lines.push(
              expandBattleTemplate('It follows {targets}.', {
                targets: expandBattleTemplate(
                  effect.tracking.target === 'enemy'
                    ? 'enemies'
                    : effect.tracking.target === 'self'
                      ? 'you'
                      : 'friendly units',
                ),
              }),
            );
          options.addDetail({
            name: `${options.art?.name ?? options.buff?.name ?? 'effect'}:field:${depth}:${index}`,
            title,
            icon: options.art?.icon ?? options.buff?.icon ?? '',
            lines,
          });
          line = expandBattleTemplate(rootTarget ? 'create a {field}' : 'create a {field} around {targets}', {
            field: `<name>${expandBattleTemplate(title)}</name>`,
            targets: recipients || expandBattleTemplate(target === 'self' ? 'you' : 'the target'),
          });
          break;
        }
        line = expandBattleTemplate(
          effect.duration
            ? 'Create a field around {targets} for <num>{duration}s</num>.'
            : 'Maintain a field around {targets} until battle end.',
          {
            duration,
            targets: recipients || expandBattleTemplate(target === 'self' ? 'you' : 'the target'),
          },
        );
        break;
      case 'trigger':
        return [];
      case 'setState':
        return [];
      case 'intercept':
        if (effect.interceptor === 'selected') {
          const enemy = effect.interceptorTargetting ? targetting?.named?.[effect.interceptorTargetting] : targetting;
          const description = enemy && options.art
            ? describeBattleArtTargetting({ ...options.art, targetting: enemy }).replace(expandBattleTemplate('Target: '), '').replace(/\.$/, '')
            : expandBattleTemplate('the linked enemy');
          line = expandBattleTemplate('For {duration}, redirect {amount} of incoming damage from {targets} onto {enemy}.', {
            duration: asAmount(`${formatNumber(effect.duration ? evaluateScaling(effect.duration, scope, 1) : 0)}s`),
            amount: asAmount(`${formatNumber(evaluateScaling(effect.percent, scope, 1))}%`),
            targets: recipients || expandBattleTemplate('the target'),
            enemy: description.charAt(0).toLowerCase() + description.slice(1),
          });
          break;
        }
        if (effect.interceptor === 'caster') {
          const reachInHeader =
            options.sourceLabel &&
            rootTarget &&
            group &&
            'range' in group &&
            group.range === effect.guardRange;
          line = expandBattleTemplate(
            'Intercept {amount} of incoming damage for {targets}{duration}{reach}.',
            {
              amount: asAmount(`${formatNumber(evaluateScaling(effect.percent, scope, 1))}%`),
              targets: recipients || expandBattleTemplate('the target'),
              duration: effect.duration ? expandBattleTemplate(' for <num>{duration}s</num>', { duration }) : '',
              reach: reachInHeader
                ? ''
                : expandBattleTemplate(' while within <name>{range}</name> range', {
                    range: expandBattleTemplate(battleRangeLabels[effect.guardRange ?? 'far']),
                  }),
            },
          );
          break;
        }
        line = expandBattleTemplate(
            effect.duration
              ? 'Redirect {amount} of incoming damage to a friendly summon within <name>{range}</name> range for <num>{duration}s</num>.'
              : 'Redirect {amount} of incoming damage to a friendly summon within <name>{range}</name> range.',
          {
            amount: asAmount(`${formatNumber(evaluateScaling(effect.percent, scope, 1))}%`),
            range: expandBattleTemplate(battleRangeLabels[effect.guardRange ?? 'far']),
            duration,
          },
        );
        break;
      case 'amplify':
        line = expandBattleTemplate(
          'Empower {uses} effects by {amount}, sharing a {budget} bonus budget. Lasts <num>{duration}s</num>.',
          {
            uses: number(effect.uses),
            amount: asAmount(`${formatNumber(evaluateScaling(effect.amount, scope, 1))}%`),
            budget: number(effect.budget),
            duration,
          },
        );
        break;
      case 'dodge':
        options.addDetail?.({
          name: 'Dodge',
          title: 'Dodge',
          icon: options.art?.icon ?? options.buff?.icon ?? '',
          lines: [
            'While Dodge is active, each incoming enemy hit that does not bypass Damage Reduction deals no damage.',
            'True Damage and damage that bypasses Damage Reduction ignore Dodge.',
          ],
        });
        line = expandBattleTemplate('Dodge incoming enemy damage for <num>{duration}s</num>.', { duration });
        if (effect.hits) line += ' ' + expandBattleTemplate('Lasts for {hits} [[{count} | 1 : hit | hits]].', {
          hits: number(effect.hits), count: evaluateScaling(effect.hits, scope, 1),
        });
        break;
      case 'cleanse':
        clause = true;
        line = expandBattleTemplate(
          effect.mode === 'beneficialTimed'
            ? 'remove <num>{amount}</num> temporary beneficial buff [[{amount} | 1 : stack | stacks]]{targeting}'
            : target === 'enemy'
            ? 'remove <num>{amount}</num> beneficial buff [[{amount} | 1 : stack | stacks]]{targeting}'
            : 'cleanse <num>{amount}</num> [[{amount} | 1 : affliction | afflictions]]{targeting}',
          {
            amount: evaluateScaling(effect.amount, scope, 1),
            targeting:
              recipients && !sharedTargets ? expandBattleTemplate(' from {targets}', { targets: recipients }) : '',
          },
        );
        break;
      case 'removeStatus':
        return [];
    }
    if (
      effect.condition ||
      effect.delay ||
      effect.travelTime ||
      effect.maxPerRecipient ||
      group?.withinField ||
      (group?.origin && group.origin !== 'selectedSummon')
    )
      line = finalizeTooltipText(line);
    if (group?.withinField)
      line +=
        ' ' +
        expandBattleTemplate('Only affects targets inside your <name>{field}</name> field.', {
          field: expandBattleTemplate(battleBuffMap[group.withinField]?.displayName ?? group.withinField),
        });
    if (effect.maxPerRecipient)
      line +=
        ' ' +
        expandBattleTemplate('Each unit can receive at most {amount} from this field.', {
          amount: number(effect.maxPerRecipient),
        });
    if (effect.kind === 'field' && !fieldInAux && effect.growth)
      line += ' ' + expandBattleTemplate('It grows over time.');
    if (effect.kind === 'field' && !fieldInAux && effect.tracking)
      line +=
        ' ' +
        expandBattleTemplate('It follows {targets}.', {
          targets: expandBattleTemplate(
            effect.tracking.target === 'enemy'
              ? 'enemies'
              : effect.tracking.target === 'self'
                ? 'you'
                : 'friendly units',
          ),
        });
    if (effect.kind === 'field' && !fieldInAux && effect.followsCaster)
      line += ' ' + expandBattleTemplate('It moves with you.');
    if (effect.kind === 'intercept' && effect.budget)
      line +=
        ' ' +
        expandBattleTemplate('Redirect up to {amount} damage.', {
          amount: number(effect.budget),
        });
    if (effect.condition) {
      const condition = describeResourceCondition(effect.condition);
      if (condition) line = condition + ' ' + line.charAt(0).toLowerCase() + line.slice(1);
    }
    const scalingBonus =
      effect.kind === 'damage'
        ? describeBattleScalingBonus(effect.amount, scope)
        : effect.kind === 'stun'
          ? describeBattleScalingBonus(effect.duration, scope, true, expandBattleTemplate('Stun duration'))
          : '';
    const scalingDetail = scalingBonus ? [{ text: scalingBonus, clause: false }] : [];
    const breakBefore =
      returnsToSummon ||
      (previous !== undefined &&
        (group?.target === 'ally' || group?.target === 'selfOrAlly') &&
        getBattleEffectTargetting(effect) !== undefined &&
        getBattleEffectTargetting(previous) !== getBattleEffectTargetting(effect)) ||
      (previous !== undefined &&
        !!group?.type &&
        group.type !== 'individual' &&
        getBattleEffectTargetting(previous) !== getBattleEffectTargetting(effect));
    clause =
      clause &&
      !effect.condition &&
      !effect.delay &&
      !effect.travelTime &&
      !effect.maxPerRecipient &&
      !group?.withinField &&
      (!group?.origin || group.origin === 'selectedSummon');
    if (effect.kind === 'field' && !fieldInAux)
      line +=
        ' ' +
        expandBattleTemplate('Every <num>{interval}s</num>:', {
          interval: formatNumber(effect.interval),
        });
    const afterHits = effect.kind === 'damage' && effect.finalEffects?.length
      ? [describeBattleTrigger(expandBattleTemplate('After the final hit'),
          describeBattleEffects(effect.finalEffects, scope, options, depth + 1).join(' '))]
      : [];
    if (options.target) {
      if (
        recipients &&
        !(effect.kind === 'move' && effect.mode === 'pull') &&
        ![
          'damage',
          'heal',
          'barrier',
          'finisherQi',
          'createBuff',
          'stun',
          'cleanse',
          'field',
          'detonateBuff',
          'transferBarrier',
          'transferHealth',
          'copyBuff',
          'command',
          'summon',
          'martialResource',
        ].includes(effect.kind)
      )
        line += ' ' + expandBattleTemplate('Affects {targets}.', { targets: recipients });
      if (effect.delay || effect.travelTime)
        line +=
          ' ' +
          expandBattleTemplate('Takes effect after <num>{delay}s</num>.', {
            delay: formatNumber((effect.delay ?? 0) + (effect.travelTime ?? 0)),
          });
      const nested =
        effect.kind === 'field' && !fieldInAux
          ? describeBattleEffects(
              effect.effects,
              scope,
              {
                ...options,
                field: true,
                targetting: getBattleFieldTargetting(effect),
              },
              depth + 1,
            )
          : effect.kind === 'damage'
            ? afterHits
            : [];
      if (effect.kind === 'field' && !fieldInAux)
        return [{ text: [line, ...nested].join(' '), clause: false }];
      return [
        { text: line, clause, breakBefore },
        ...scalingDetail,
        ...nested.map((text) => ({ text, clause: false })),
      ];
    }
    const targeting: string[] = [];
    if (
      recipients &&
      !(effect.kind === 'move' && effect.mode === 'pull') &&
      ![
        'damage',
        'heal',
        'barrier',
        'finisherQi',
        'createBuff',
        'stun',
        'cleanse',
        'field',
        'detonateBuff',
        'transferBarrier',
        'command',
        'summon',
        'martialResource',
      ].includes(effect.kind)
    )
      targeting.push(expandBattleTemplate('Affects {targets}.', { targets: recipients }));
    if (effect.delay || effect.travelTime)
      targeting.push(
        expandBattleTemplate('Impact after <num>{delay}s</num>.', {
          delay: formatNumber((effect.delay ?? 0) + (effect.travelTime ?? 0)),
        }),
      );
    if (targeting.length) line += ' ' + targeting.join(' ');
    const nested =
      effect.kind === 'field' && !fieldInAux
        ? describeBattleEffects(
            effect.effects,
            scope,
            {
              ...options,
              field: true,
              targetting: getBattleFieldTargetting(effect),
            },
            depth + 1,
          )
        : effect.kind === 'damage'
          ? afterHits
          : [];
    if (effect.kind === 'field' && !fieldInAux)
      return [{ text: [line, ...nested].join(' '), clause: false }];
    return [
      { text: line, clause, breakBefore },
      ...scalingDetail,
      ...nested.map((text) => ({ text, clause: false })),
    ];
  },
  );
  const lines: string[] = [];
  let clauses: string[] = [];
  const flush = () => {
    if (!clauses.length) return;
    const sentence =
      clauses.length === 1
        ? clauses[0]
        : expandBattleTemplate(clauses.length > 2 ? '{effects}, and {last}' : '{effects} and {last}', {
            effects: clauses.slice(0, -1).join(', '),
            last: clauses[clauses.length - 1],
          });
    lines.push(finalizeTooltipText(sentence));
    clauses = [];
  };
  for (const part of parts) {
    if (!part.text) continue;
    if (part.breakBefore) flush();
    if (part.clause) clauses.push(part.text);
    else {
      flush();
      lines.push(finalizeTooltipText(part.text));
    }
  }
  flush();
  return lines;
}
