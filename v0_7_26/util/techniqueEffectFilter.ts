import type { Buff, BuffEffect } from '../types/buff';
import type { Technique } from '../types/technique';
import { t } from './translation';

type TechniqueEffectFilterGroup = 'requirements' | 'consumes' | 'produces' | 'converts' | 'effects';

const techniqueEffectFilterGroupOrder: TechniqueEffectFilterGroup[] = [
  'requirements',
  'consumes',
  'produces',
  'converts',
  'effects',
];

interface TechniqueEffectFilter {
  key: string;
  label: string;
  group: TechniqueEffectFilterGroup;
}

const getBuffEffectFilterEffects = (buff: Buff): BuffEffect[] => [
  // Triggered listeners depend on later combat events and are not direct technique effects.
  ...(buff.beforeTechniqueEffects ?? []),
  ...(buff.afterTechniqueEffects ?? []),
  ...(buff.onStackGainEffects ?? []),
  ...(buff.onRoundEffects ?? []),
  ...(buff.onRoundStartEffects ?? []),
  ...(buff.onCombatStartEffects ?? []),
  ...(buff.blockTriggerEffects?.flatMap(({ effects }) => effects) ?? []),
  ...(buff.interceptBuffEffects?.flatMap(({ effects }) => effects) ?? []),
  ...(buff.damageInterceptorEffects?.flatMap(({ effects }) => effects ?? []) ?? []),
  ...(buff.techniqueAmplifierEffects?.flatMap(({ effects }) => effects ?? []) ?? []),
  ...(buff.buffAmplifierEffects?.flatMap(({ effects }) => effects ?? []) ?? []),
];

const getBuffName = (buff: Buff | string | { kind: 'triggerSource' }): string | undefined =>
  typeof buff === 'string' ? buff : 'name' in buff ? buff.name : undefined;

export const getTechniqueEffectFilterKeys = (
  technique: Technique,
  ignoreMasteries = false,
): Set<string> => {
  const keys = new Set<string>();
  const techniqueEffects = [
    ...technique.effects,
    ...(technique.triggeredEffects?.flatMap((trigger) => trigger.effects) ?? []),
    ...(!ignoreMasteries
      ? (technique.mastery?.flatMap((mastery) =>
          mastery.kind === 'effect'
            ? mastery.effects
            : mastery.kind === 'overwriteEffects'
              ? mastery.newEffects
              : [],
        ) ?? [])
      : []),
  ];
  const grantedBuffEffects = techniqueEffects.flatMap((effect) =>
    effect.kind === 'buffSelf' || effect.kind === 'buffTarget'
      ? getBuffEffectFilterEffects(effect.buff)
      : [],
  );
  const effects = [...techniqueEffects, ...grantedBuffEffects];

  for (const requirement of technique.requirements ?? []) {
    keys.add(`requires:${requirement.buff.name}`);
  }
  for (const cost of technique.costs ?? []) {
    keys.add(`consumes:${cost.buff.name}`);
  }
  if ((technique.dropletCost ?? 0) > 0) {
    keys.add('consumes:Qi Droplets');
  }

  for (const effect of effects) {
    switch (effect.kind) {
      case 'damage':
      case 'damageSelf':
        keys.add('effect:damage');
        break;
      case 'heal':
        keys.add('effect:heal');
        break;
      case 'barrier':
        keys.add('effect:barrier');
        break;
      case 'temporaryHealth':
        keys.add('effect:temporaryHealth');
        break;
      case 'buffSelf':
        if ('name' in effect.buff) {
          keys.add(
            effect.buff.displayCategory === 'affliction' ? 'effect:affliction' : 'effect:buff',
          );
          keys.add(`gains:${effect.buff.name}`);
        }
        break;
      case 'buffTarget': {
        const buffName = getBuffName(effect.buff);
        if (buffName) {
          keys.add('effect:affliction');
          keys.add(`grants:${buffName}`);
        }
        break;
      }
      case 'consumeSelf':
      case 'consumeTarget': {
        const buffName = getBuffName(effect.buff);
        if (buffName) keys.add(`consumes:${buffName}`);
        break;
      }
      case 'convertSelf':
      case 'mergeSelf':
        keys.add(`converts:${effect.source.name}:${effect.target.name}`);
        break;
      default:
        break;
    }
  }

  return keys;
};

export const getTechniqueEffectFilters = (
  techniques: Technique[],
  ignoreMasteries = false,
): TechniqueEffectFilter[] => {
  const filters = new Map<string, Omit<TechniqueEffectFilter, 'key'>>();
  const techniquesByBuff = new Map<string, Set<string>>();
  const sharedBuffForFilter = new Map<string, string>();
  const recordUse = (buffName: string, techniqueName: string) => {
    const names = techniquesByBuff.get(buffName);
    if (names) names.add(techniqueName);
    else techniquesByBuff.set(buffName, new Set([techniqueName]));
  };
  for (const technique of techniques) {
    for (const key of getTechniqueEffectFilterKeys(technique, ignoreMasteries)) {
      const separator = key.indexOf(':');
      const kind = key.slice(0, separator);
      const buffName = key.slice(separator + 1);
      const parts = buffName.split(':');
      if (kind === 'requires' || kind === 'consumes' || kind === 'gains' || kind === 'grants') {
        recordUse(buffName, technique.name);
      } else if (kind === 'converts') {
        recordUse(parts[0], technique.name);
        recordUse(parts[1], technique.name);
      }
      if (filters.has(key)) continue;

      let group: TechniqueEffectFilterGroup;
      let label = '';
      if (kind === 'effect') {
        group = 'effects';
        const effectLabels: Record<string, string> = {
          damage: 'Does damage',
          heal: 'Heals',
          barrier: 'Grants Barrier',
          temporaryHealth: 'Grants Temporary Health',
          affliction: 'Inflicts affliction',
          buff: 'Grants buff',
        };
        label = t(effectLabels[parts[0]]);
      } else if (kind === 'converts') {
        group = 'converts';
        sharedBuffForFilter.set(key, parts[1]);
        label = t('Converts {source} to {target}', {
          source: t(parts[0]),
          target: t(parts[1]),
        });
      } else {
        const labels: Record<string, string> = {
          requires: 'Requires {buff}',
          gains: 'Gains {buff}',
          grants: 'Grants {buff}',
          consumes: 'Consumes {buff}',
        };
        group =
          kind === 'requires' ? 'requirements' : kind === 'consumes' ? 'consumes' : 'produces';
        if (group === 'produces') sharedBuffForFilter.set(key, buffName);
        label = t(labels[kind], { buff: t(buffName) });
      }
      filters.set(key, { label, group });
    }
  }

  return [...filters]
    .filter(([key]) => {
      const buffName = sharedBuffForFilter.get(key);
      return buffName === undefined || (techniquesByBuff.get(buffName)?.size ?? 0) >= 2;
    })
    .map(([key, filter]) => ({ key, ...filter }))
    .sort(
      (a, b) =>
        techniqueEffectFilterGroupOrder.indexOf(a.group) -
          techniqueEffectFilterGroupOrder.indexOf(b.group) || a.label.localeCompare(b.label),
    );
};
