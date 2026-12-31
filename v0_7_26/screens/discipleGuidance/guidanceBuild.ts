import { cloneDeep } from 'lodash';
import Prando from 'prando';
import { tournamentMonsters } from '../../data/monsters/tournament/tournament';
import { getGuidanceRecipes, getPurchasedGuidanceItems } from './guidanceRecipes';
import { techniques, techniqueMap } from '../../data/techniques/techniques';
import { itemMap } from '../../data/items/items';
import { getItemKey } from '../../util/itemMatching';
import { fighterSchool } from '../../data/guidance/guidanceLibrary';
import { filterEffectiveHarmonies } from '../../util/harmonyAugment';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import type { RecipeHarmonyType } from '../../types/crafting';
import type { Item, ItemDesc } from '../../types/item';
import type { SectDisciple } from '../../types/sect';
import type { StoredStyle } from '../../types/entity';
import { realms, type Realm } from '../../types/realm';
import { condensationArts } from '../../data/items/condensationArt/condensationArts';

export const getGuidanceCondensationArt = (disciple: SectDisciple): ItemDesc | undefined => {
  if (realms.indexOf(disciple.realm) < realms.indexOf('coreFormation')) return undefined;
  const pool = condensationArts.filter(
    (art) => realms.indexOf(art.realm) <= realms.indexOf(disciple.realm),
  );
  const rng = new Prando(`guidance-condensation:${disciple.id}`);
  return pool.length ? { name: pool[rng.nextInt(0, pool.length - 1)].name } : undefined;
};

export interface GuidanceEquipment {
  clothing?: ItemDesc;
  talismans: ItemDesc[];
  artefacts: ItemDesc[];
  mount?: ItemDesc;
}

/** The extra talisman slot from Energised Pearl Core is awarded on entering Pillar Creation. */
export const getGuidanceTalismanSlots = (realm: Realm, requested: number): number =>
  realms.indexOf(realm) < realms.indexOf('pillarCreation') ? 1 : Math.max(1, requested);

const harmonies: RecipeHarmonyType[] = [
  'forge',
  'alchemical',
  'inscription',
  'resonance',
  'formless',
  'enhancingEcho',
  'eccentricDecree',
  'captivatingCadence',
  'returningCycle',
];

const schoolReferences = new Map<SectDisciple['school'], Set<string>>();
const referenceKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '_');

/** Read mechanical references, excluding item names and descriptive text. */
export const getGuidanceEquipmentWeight = (item: Item, school: SectDisciple['school']): number => {
  if (
    item.kind === 'clothing' ||
    item.kind === 'talisman' ||
    item.kind === 'artefact' ||
    item.kind === 'mount'
  ) {
    const stats = item.kind === 'clothing' ? item.stats : item.combatStats;
    const schoolBonuses = Object.entries(stats ?? {}).filter(
      ([key, value]) =>
        /^(weapon|blood|fist|celestial|cloud|blossom)(Boost|Affinity)$/.test(key) &&
        typeof value === 'number' &&
        value > 0,
    );
    // Shared buffs must not make gear dedicated to another school an equally good default.
    if (schoolBonuses.length) {
      return schoolBonuses.some(([key]) => key === `${school}Boost` || key === `${school}Affinity`)
        ? 6
        : 1;
    }
  }

  let references = schoolReferences.get(school);
  if (!references) {
    references = new Set([school]);
    const collect = (value: unknown): void => {
      if (!value || typeof value !== 'object') return;
      for (const [key, child] of Object.entries(value)) {
        if (key === 'name' && typeof child === 'string') references?.add(referenceKey(child));
        if (!['description', 'tooltip', 'icon', 'displayName'].includes(key)) collect(child);
      }
    };
    techniques
      .filter((technique) =>
        Array.isArray(technique.type) ? technique.type.includes(school) : technique.type === school,
      )
      .forEach(collect);
    schoolReferences.set(school, references);
  }
  const interacts = (value: unknown): boolean => {
    if (typeof value === 'string') {
      const normalized = `_${referenceKey(value)}_`;
      return [...references].some((reference) => normalized.includes(`_${reference}_`));
    }
    if (!value || typeof value !== 'object') return false;
    return Object.entries(value).some(([key, child]) => {
      if (['description', 'tooltip', 'icon', 'displayName'].includes(key)) return false;
      if (key === `${school}Boost` || key === `${school}Affinity`) {
        if (typeof child === 'number') return child > 0;
        if (
          child &&
          typeof child === 'object' &&
          'value' in child &&
          typeof child.value === 'number'
        )
          return child.value > 0;
        return interacts(child);
      }
      return interacts(child);
    });
  };
  if (
    item.kind !== 'clothing' &&
    item.kind !== 'talisman' &&
    item.kind !== 'artefact' &&
    item.kind !== 'mount'
  )
    return 1;
  const mechanics = {
    stats: item.kind === 'clothing' ? item.stats : item.combatStats,
    buffs: item.buffs,
    techniques: item.kind === 'artefact' ? item.techniques : undefined,
    setBonus: item.kind === 'mount' ? undefined : item.setBonus,
  };
  return interacts(mechanics) ? 3 : 1;
};

export const guidanceEquipmentStock = (disciple: SectDisciple, includeMount: boolean) => {
  const recipes = getGuidanceRecipes(disciple, includeMount);
  const shopTalismans = [...getPurchasedGuidanceItems()]
    .map((name) => itemMap[name])
    .filter((item) => item?.kind === 'talisman' && item.realm === disciple.realm);
  const allowedEquipment = new Set(
    recipes.flatMap((recipe) => [
      recipe.baseItem.name,
      recipe.perfectItem.name,
      ...(recipe.sublimeItem ? [recipe.sublimeItem.name] : []),
    ]),
  );
  for (const talisman of shopTalismans) allowedEquipment.add(talisman.name);
  const items = [
    ...new Map(
      [...recipes.map((recipe) => recipe.sublimeItem ?? recipe.perfectItem), ...shopTalismans]
        .filter(
          (item) =>
            ['clothing', 'talisman', 'artefact', ...(includeMount ? ['mount'] : [])].includes(
              item.kind,
            ) && item.realm === disciple.realm,
        )
        .map((item) => [item.name, item]),
    ).values(),
  ];
  return { items, allowedEquipment };
};

/** Keep authored technique order and equipment together. Higher realms without
 * a tournament roster inherit the nearest earlier build in their school. */
export const createGuidanceBuild = (
  disciple: SectDisciple,
  retainedEquipment?: GuidanceEquipment,
): { style: StoredStyle; equipment: GuidanceEquipment; equipmentPool: ItemDesc[] } => {
  const rng = new Prando(`guidance-build:${disciple.id}:${disciple.realm}`);
  const candidates = tournamentMonsters.filter(
    (fighter) =>
      fighterSchool(fighter) === disciple.school &&
      realms.indexOf(fighter.realm) <= realms.indexOf(disciple.realm) &&
      fighter.stances.every((stance) =>
        stance.techniques.every((technique) => {
          const registered = techniqueMap[technique.name];
          return (
            registered?.realm && realms.indexOf(registered.realm) <= realms.indexOf(disciple.realm)
          );
        }),
      ),
  );
  const nearestRealm = Math.max(...candidates.map((fighter) => realms.indexOf(fighter.realm)));
  const pool = candidates.filter((fighter) => realms.indexOf(fighter.realm) === nearestRealm);
  const authored = pool.length ? pool[rng.nextInt(0, pool.length - 1)] : undefined;
  if (!authored) throw new Error(`Missing authored guidance build for ${disciple.school}`);

  const style: StoredStyle = {
    id: `guidance:${disciple.id}`,
    name: 'Disciple Style',
    stances: [...authored.stances]
      .sort((first, second) => {
        const position = (name: string) =>
          authored.stanceRotation.findIndex((rule) =>
            rule.kind === 'single' ? rule.stance === name : rule.stances.includes(name),
          );
        return position(first.name) - position(second.name);
      })
      .map((stance, index) => ({
        name: stance.name,
        techniques: stance.techniques
          .slice(0, getTechniqueSlots(disciple.realm))
          .map((technique) => technique.name),
        stanceRule: {
          kind: 'rotation',
          position: index,
        },
      })),
  };
  const authoredEquipment: GuidanceEquipment = {
    clothing: authored.clothing,
    talismans: authored.talismans ?? [],
    artefacts: authored.artefacts ?? [],
    mount: authored.mount,
  };
  const equipment = cloneDeep(retainedEquipment ?? authoredEquipment);

  const { items, allowedEquipment } = guidanceEquipmentStock(disciple, Boolean(equipment.mount));
  const retained = [
    ...new Map(
      [
        authoredEquipment.clothing,
        ...authoredEquipment.talismans,
        ...authoredEquipment.artefacts,
        authoredEquipment.mount,
        equipment.clothing,
        ...equipment.talismans,
        ...equipment.artefacts,
        equipment.mount,
      ]
        .filter((item): item is ItemDesc => item !== undefined && allowedEquipment.has(item.name))
        .map((item) => [getItemKey(item), item]),
    ).values(),
  ];
  const selected: Item[] = [];
  const kinds: ('clothing' | 'talisman' | 'artefact' | 'mount')[] = [
    'clothing',
    'talisman',
    'artefact',
    'mount',
  ];
  for (const kind of kinds) {
    if (kind === 'mount' && !equipment.mount) continue;
    const existing = retained.filter((desc) => itemMap[desc.name]?.kind === kind);
    const options = items.filter(
      (item) => item.kind === kind && !existing.some((desc) => desc.name === item.name),
    );
    const target = rng.nextInt(4, 7);
    const bestWeight = Math.max(
      ...items
        .filter((item) => item.kind === kind)
        .map((item) => getGuidanceEquipmentWeight(item, disciple.school)),
    );
    if (
      options.length &&
      !existing.some((desc) => {
        const item = itemMap[desc.name];
        return (
          item.realm === disciple.realm &&
          getGuidanceEquipmentWeight(item, disciple.school) === bestWeight
        );
      })
    ) {
      const preferred = options.filter(
        (item) => getGuidanceEquipmentWeight(item, disciple.school) === bestWeight,
      );
      const item = preferred[rng.nextInt(0, preferred.length - 1)];
      selected.push(item);
      options.splice(options.indexOf(item), 1);
    }
    for (
      let count = existing.length + selected.filter((item) => item.kind === kind).length;
      count < target && options.length;
      count++
    ) {
      const weights = options.map((item) => getGuidanceEquipmentWeight(item, disciple.school));
      let roll = rng.next() * weights.reduce((sum, weight) => sum + weight, 0);
      let index = 0;
      while (index < options.length - 1 && roll >= weights[index]) roll -= weights[index++];
      selected.push(options.splice(index, 1)[0]);
    }
  }
  const equipmentPool: ItemDesc[] = selected.map((item) => {
    const desc: ItemDesc = { name: item.name };
    if (realms.indexOf(disciple.realm) >= realms.indexOf('coreFormation')) {
      const options = filterEffectiveHarmonies(
        item,
        item.dropHarmonies?.length ? item.dropHarmonies : harmonies,
      );
      if (options.length) {
        desc.harmonyAugment = {
          type: options[rng.nextInt(0, options.length - 1)],
          quality: rng.nextInt(1, 4),
        };
      }
    }
    return desc;
  });
  equipmentPool.push(...cloneDeep(retained));
  const chooseDefault = (
    kind: 'clothing' | 'talisman' | 'artefact' | 'mount',
    current: ItemDesc | undefined,
    used: ItemDesc[] = [],
  ): ItemDesc | undefined => {
    const available = equipmentPool.filter((desc) => {
      const item = itemMap[desc.name];
      return (
        item.kind === kind &&
        item.realm === disciple.realm &&
        !used.some((entry) => entry.name === desc.name)
      );
    });
    if (!available.length)
      return current && allowedEquipment.has(current.name) ? current : undefined;
    const bestWeight = Math.max(
      ...available.map((desc) => getGuidanceEquipmentWeight(itemMap[desc.name], disciple.school)),
    );
    if (
      current &&
      allowedEquipment.has(current.name) &&
      itemMap[current.name].realm === disciple.realm &&
      getGuidanceEquipmentWeight(itemMap[current.name], disciple.school) >= bestWeight &&
      !used.some((entry) => entry.name === current.name)
    )
      return current;
    const preferred = available.filter(
      (desc) => getGuidanceEquipmentWeight(itemMap[desc.name], disciple.school) === bestWeight,
    );
    return cloneDeep(preferred[rng.nextInt(0, preferred.length - 1)]);
  };
  equipment.clothing = chooseDefault('clothing', equipment.clothing);
  const multipleSlotKinds: ('talisman' | 'artefact')[] = ['talisman', 'artefact'];
  for (const kind of multipleSlotKinds) {
    const key = kind === 'talisman' ? 'talismans' : 'artefacts';
    const defaults: ItemDesc[] = [];
    const slots =
      kind === 'talisman'
        ? getGuidanceTalismanSlots(disciple.realm, equipment[key].length)
        : Math.max(1, equipment[key].length);
    for (let index = 0; index < slots; index++) {
      const item = chooseDefault(kind, equipment[key][index], defaults);
      if (item) defaults.push(item);
    }
    equipment[key] = defaults;
  }
  if (equipment.mount) equipment.mount = chooseDefault('mount', equipment.mount);
  return { style, equipment, equipmentPool };
};
