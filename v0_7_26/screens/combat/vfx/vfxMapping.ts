import type { Buff } from '../../../types/buff';
import type { Scaling } from '../../../types/stat';
import type { Technique, TechniqueEffect } from '../../../types/technique';
import type { RealTechniqueElement } from '../../../types/element';
import type { TechniqueVfx, VfxMapping } from '../../../types/vfx';
import { combatVfx } from '../../../data/vfx/vfx';
import { qiVfx } from '../../../data/vfx/techniques/qi';

function effectResources(effect: TechniqueEffect): Set<string> {
  const names = new Set<string>();
  const seen = new Set<Scaling>();
  const buff = (value: Buff | string) => {
    names.add(typeof value === 'string' ? value : value.name);
    if (typeof value !== 'string') {
      if (value.buffType) names.add(value.buffType);
      if (value.flag) names.add(value.flag);
    }
  };
  const scaling = (value: Scaling | undefined) => {
    if (!value || seen.has(value)) return;
    seen.add(value);
    if (value.buff) buff(value.buff);
    if (value.scaling) names.add(value.scaling);
    if (value.customScaling) names.add(value.customScaling.scaling);
    scaling(value.multiplier);
    scaling(value.max);
    scaling(value.scalingMax);
  };
  if ('buff' in effect) buff(effect.buff);
  if (effect.kind === 'convertSelf' || effect.kind === 'mergeSelf') {
    buff(effect.source);
    buff(effect.target);
  }
  if (effect.condition?.kind === 'buff') buff(effect.condition.buff);
  if ('amount' in effect) scaling(effect.amount);
  if ('hits' in effect) scaling(effect.hits);
  if (effect.kind === 'mergeSelf') {
    scaling(effect.sourceStacks);
    scaling(effect.targetStacks);
  }
  return names;
}

function typeKey(type: VfxMapping['type']): string {
  return typeof type === 'string' ? type : [...new Set(type)].sort().join('+');
}

interface MappingEntry {
  definition: TechniqueVfx;
  mapping: VfxMapping;
  type: VfxMapping['type'];
}

interface MappingIndex {
  definitions: readonly TechniqueVfx[];
  entries: MappingEntry[];
  byType: Map<string, MappingEntry[]>;
}

const mappingIndices = new WeakMap<object, MappingIndex>();

function sameType(first: VfxMapping['type'], second: VfxMapping['type']): boolean {
  if (typeof first === 'string' || typeof second === 'string') return first === second;
  return first.length === second.length && first.every((type, index) => type === second[index]);
}

function mappingsFor(library: readonly TechniqueVfx[], owner: object): MappingIndex {
  const previous = mappingIndices.get(owner);
  if (previous && previous.definitions.length === library.length) {
    let index = 0;
    const unchanged = library.every((definition, definitionIndex) => {
      if (previous.definitions[definitionIndex] !== definition) return false;
      for (const mapping of definition.mappings ?? []) {
        const entry = previous.entries[index++];
        if (
          !entry ||
          entry.mapping !== mapping ||
          entry.definition !== definition ||
          !sameType(entry.type, mapping.type)
        )
          return false;
      }
      return true;
    });
    if (unchanged && index === previous.entries.length) return previous;
  }

  const entries: MappingEntry[] = [];
  const byType = new Map<string, MappingEntry[]>();
  for (const definition of library) {
    for (const mapping of definition.mappings ?? []) {
      const entry: MappingEntry = {
        definition,
        mapping,
        // Snapshot arrays as mods may edit a mapping's schools in place.
        type: typeof mapping.type === 'string' ? mapping.type : [...mapping.type],
      };
      entries.push(entry);
      const key = typeKey(mapping.type);
      const matches = byType.get(key);
      if (matches) matches.push(entry);
      else byType.set(key, [entry]);
    }
  }
  const result = { definitions: [...library], entries, byType };
  mappingIndices.set(owner, result);
  return result;
}

/** Exact mechanical references only. Technique titles, icons and prose never participate. */
export function resolveTechniqueVfx(
  technique: Pick<
    Technique,
    'type' | 'noneType' | 'effects' | 'vfx' | 'vfxResources' | 'requirements' | 'costs'
  >,
  effect?: TechniqueEffect,
  library?: readonly TechniqueVfx[],
): readonly TechniqueVfx[] {
  if (effect?.vfx !== undefined) return effect.vfx;
  if (technique.vfx !== undefined) return technique.vfx;

  const direct = effect ? effectResources(effect) : new Set<string>();
  const context = new Set(technique.vfxResources);
  const required = new Set(
    (technique.requirements ?? [])
      .filter((entry) => entry.amount > 0)
      .map((entry) => entry.buff.name),
  );
  for (const entry of technique.effects)
    for (const name of effectResources(entry)) context.add(name);
  for (const entry of [...(technique.costs ?? []), ...(technique.requirements ?? [])])
    context.add(entry.buff.name);

  // Keep registration order for overrides, but search only the relevant schools.
  // Validate live definitions/types so direct mod edits cannot leave stale buckets.
  const mappings = mappingsFor(library ?? Object.values(combatVfx), library ?? combatVfx);
  const find = (type: VfxMapping['type'], specificEffect: boolean, noneType?: string) => {
    const matches = new Map<string, { entry: MappingEntry; score: number }>();
    for (const entry of mappings.byType.get(typeKey(type)) ?? []) {
      const { mapping } = entry;
      if (mapping.noneType !== noneType) continue;
      if (specificEffect !== (mapping.effect !== undefined)) continue;
      if (
        mapping.effect !== undefined &&
        (!effect ||
          !(typeof mapping.effect === 'string'
            ? mapping.effect === effect.kind
            : mapping.effect.includes(effect.kind)))
      )
        continue;
      const resources = mapping.resources;
      const score = !resources?.length
        ? 0
        : resources.some((name) => direct.has(name))
          ? 3
          : resources.some((name) => required.has(name))
            ? 2
            : resources.some((name) => context.has(name))
              ? 1
              : -1;
      if (score < 0) continue;
      // Later registrations replace equal selectors, so mods can replace a default rule.
      const key = [...(resources ?? [])].sort().join('\0');
      matches.set(key, { entry, score });
    }
    return [...matches.values()];
  };
  const choose = (type: VfxMapping['type'], noneType?: string) => {
    const specific = find(type, true, noneType);
    const defaults = find(type, false, noneType);
    // A resource is a refinement of its school, such as Sunlight within Celestial.
    // Its default remains more specific than an unrefined school/effect rule.
    const bestResource = Math.max(-1, ...[...specific, ...defaults].map((entry) => entry.score));
    const preferred = specific.filter((entry) => entry.score === bestResource);
    const matches = preferred.length
      ? preferred
      : defaults.filter((entry) => entry.score === bestResource);
    return [...new Set(matches.map(({ entry }) => entry.definition))];
  };

  const neutralTypeOnly =
    technique.type === 'none' ||
    (Array.isArray(technique.type) && technique.type.every((type) => type === 'none'));
  if (neutralTypeOnly && technique.noneType) {
    const family = choose('none', technique.noneType);
    if (family.length) return family;
  }
  if (Array.isArray(technique.type)) {
    const types = [
      ...new Set(technique.type.filter((type): type is RealTechniqueElement => type !== 'none')),
    ];
    // Complete combinations take precedence over single-school rules for this effect.
    const combined = find(types, true);
    if (combined.length) {
      const score = Math.max(...combined.map((entry) => entry.score));
      return [
        ...new Set(
          combined.filter((entry) => entry.score === score).map(({ entry }) => entry.definition),
        ),
      ];
    }
    const singles = types.flatMap((type) => find(type, true));
    if (singles.length) return [...new Set(types.flatMap((type) => choose(type)))];
    const defaults = choose(types);
    if (defaults.length) return defaults;
    const inherited = [...new Set(types.flatMap((type) => choose(type)))];
    return inherited.length ? inherited : [qiVfx];
  }
  const inherited = choose(technique.type);
  return inherited.length ? inherited : [qiVfx];
}
