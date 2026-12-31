import { corruptionMap } from '../data/items/corruptions';
import { Buff } from '../types/buff';
import { Technique, TechniqueEffect } from '../types/technique';
import {
  ArtefactEnchantment,
  ClothingEnchantment,
  Item,
  MountEnchantment,
  TalismanEnchantment,
} from '../types/item';
import { EnemyEntity } from '../types/entity';
import { techniques } from '../data/techniques/techniques';
import { items } from '../data/items/items';
import { monsters } from '../data/monsters/monsters';
import { enchantments } from '../data/enchantment/enchantments';
import { blueprints } from '../data/items/blueprints/blueprints';
import { mineConfigs } from '../data/mine/mineConfigs';
import { blessings } from '../data/mysticalRegion/blessings/blessings';
import { lifeforms } from '../data/life/forms/forms';
import { collectBuffsFromTechniques } from '../components/game/techniques/stanceConditionUtils';

/**
 * Pull the buffs an effect list applies directly via buffSelf / buffTarget /
 * consumeSelf / consumeTarget. Only the top-level references are needed here;
 * nested buffs (created by a buff's own effect tree) are expanded afterwards by
 * `collectBuffsFromTechniques`, which walks each seed buff recursively.
 */
const buffsFromEffects = (effects: TechniqueEffect[] | undefined): Buff[] => {
  if (!effects) return [];
  const result: Buff[] = [];
  for (const effect of effects) {
    if (
      effect.kind === 'buffSelf' ||
      effect.kind === 'buffTarget' ||
      effect.kind === 'consumeSelf' ||
      effect.kind === 'consumeTarget'
    ) {
      if (typeof effect.buff === 'object') result.push(effect.buff);
    }
  }
  return result;
};

/**
 * Collect the combat buffs an item applies directly. Crafting-only sources
 * (crafting pills/reagents, cauldrons, flames) carry `CraftingBuff`s rather than
 * combat `Buff`s and are intentionally excluded.
 */
const getItemBuffs = (item: Item): Buff[] => {
  const result: Buff[] = [];

  // Every item may carry a corruption debuff. Indexed by name in
  // `persistentBuffRegistry` so saved entries can rehydrate their definition.
  if ('corruption' in item && item.corruption) {
    result.push(item.corruption.debuff);
  }

  switch (item.kind) {
    case 'pill':
      if (item.pillKind === 'combat') result.push(...buffsFromEffects(item.effects));
      break;
    case 'concoction':
    case 'consumable':
      result.push(...buffsFromEffects(item.effects));
      break;
    case 'clothing':
    case 'talisman':
    case 'mount':
      result.push(...(item.buffs?.map((entry) => entry.buff) ?? []));
      break;
    case 'artefact':
      result.push(
        ...(item.buffs?.map((entry) => entry.buff) ?? []),
        ...item.techniques.flatMap((technique) => buffsFromEffects(technique.effects)),
      );
      break;
    case 'condensation_art':
      result.push(...(item.combatBuffs?.map((entry) => entry.buff) ?? []));
      break;
    case 'formation':
      result.push(...(item.buffs ?? []));
      break;
    case 'pillar_shard':
      for (const variant of item.variants ?? []) {
        result.push(...(variant.combatBuffs?.map((entry) => entry.buff) ?? []));
      }
      break;
    case 'life_essence':
      for (const threshold of item.thresholds ?? []) {
        result.push(...threshold.buffs);
      }
      break;
    case 'local_map':
      result.push(...(item.modifier?.buffPool ?? []));
      break;
    default:
      break;
  }

  return result;
};

/**
 * Collect the combat buffs an enchantment applies. Only clothing, talisman,
 * artefact, and mount enchantments carry a `buffs` field; the crafting-only
 * kinds (cauldron, flame, condensation art, mine) have no combat buffs.
 */
const getEnchantmentBuffs = (enchantment: (typeof enchantments)[number]): Buff[] => {
  switch (enchantment.itemKind) {
    case 'clothing':
    case 'talisman':
    case 'artefact':
    case 'mount':
      return (
        (
          enchantment as
            ClothingEnchantment | TalismanEnchantment | ArtefactEnchantment | MountEnchantment
        ).buffs?.map((entry) => entry.buff) ?? []
      );
    default:
      return [];
  }
};

/**
 * Walk a monster (plus its phases and party members) and gather the techniques
 * its stances use and the buffs it starts combat with, so buffs that only ever
 * appear on enemies still make it into the registry.
 */
const collectMonster = (
  monster: EnemyEntity,
  techs: Technique[],
  seeds: Buff[],
  seen: Set<EnemyEntity>,
): void => {
  if (seen.has(monster)) return;
  seen.add(monster);

  for (const stance of monster.stances) {
    techs.push(...stance.techniques);
  }
  if (monster.spawnCondition) {
    seeds.push(...monster.spawnCondition.buffs);
  }
  monster.pills?.forEach((entry) => seeds.push(...buffsFromEffects(entry.pill.effects)));
  monster.phases?.forEach((phase) => collectMonster(phase, techs, seeds, seen));
  monster.party?.forEach((member) => collectMonster(member, techs, seeds, seen));
};

/**
 * Build a flat registry of every combat `Buff` in the game, keyed by buff name,
 * regardless of where it is defined. Buffs are gathered from combat techniques,
 * items (combat pills, concoctions, consumables, talismans, artefacts, clothing,
 * mounts, condensation arts, formations, pillar shards, life essences, local
 * map modifier pools, and item-corruption debuffs), enchantments, monster spawn
 * conditions, mine sickness buffs, blueprint buff rooms, mystical region
 * blessings, and lifeform passive buffs. Each collected buff is then expanded
 * recursively through the shared `collectBuffsFromTechniques` walk so child
 * buffs reached via buffSelf / buffTarget / convertSelf / merge are included.
 *
 * This is the general counterpart to the hand-picked `techniqueBuffs` object:
 * it lists buffs the same way `techniques` lists techniques. When two buffs
 * share a name the first one reached wins, matching the de-duplication the
 * combat engine itself applies.
 */
export const getAllBuffs = (): Record<string, Buff> => {
  const collectedTechniques: Technique[] = [...techniques];
  const seedBuffs: Buff[] = Object.values(corruptionMap).map((corruption) => corruption.debuff);

  for (const item of items) {
    seedBuffs.push(...getItemBuffs(item));
  }

  for (const enchantment of enchantments) {
    seedBuffs.push(...getEnchantmentBuffs(enchantment));
  }

  for (const blueprint of blueprints) {
    if (blueprint.room.kind === 'buff') {
      seedBuffs.push(...blueprint.room.buffs);
    }
  }

  for (const config of Object.values(mineConfigs)) {
    if (config.sicknessBuff) {
      seedBuffs.push(config.sicknessBuff);
    }
  }

  for (const blessing of blessings) {
    seedBuffs.push(blessing.buff);
  }

  for (const lifeform of lifeforms) {
    seedBuffs.push(...lifeform.buffs);
  }

  const seenMonsters = new Set<EnemyEntity>();
  for (const monster of monsters) {
    collectMonster(monster, collectedTechniques, seedBuffs, seenMonsters);
  }

  // De-duplicate techniques by name so the recursive walk does not re-process
  // the same technique repeatedly (many monsters reuse the same techniques).
  const uniqueTechniques = new Map<string, Technique>();
  for (const technique of collectedTechniques) {
    if (!uniqueTechniques.has(technique.name)) {
      uniqueTechniques.set(technique.name, technique);
    }
  }

  const { selfBuffs, targetBuffs } = collectBuffsFromTechniques(
    [...uniqueTechniques.values()],
    seedBuffs,
  );

  const buffMap: Record<string, Buff> = {};
  for (const buff of [...selfBuffs, ...targetBuffs]) {
    if (!buffMap[buff.name]) {
      buffMap[buff.name] = buff;
    }
  }
  return buffMap;
};
