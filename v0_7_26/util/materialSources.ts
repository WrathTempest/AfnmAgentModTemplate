import { auctionItemPool } from '../data/auction/itemPool';
import { characterMap } from '../data/characters/characters';
import { crops } from '../data/crops/crops';
import { fallenStars } from '../data/fallenStar/fallenStar';
import { guilds } from '../data/guilds/guilds';
import { uncutStones } from '../data/items/uncutStones';
import { recipes } from '../data/items/recipes/recipes';
import {
  shugouChasmNormalDrops,
  shugouChasmRareDrops,
} from '../data/locations/coreFormation/shugouChasm';
import { locations } from '../data/locations/locations';
import { mineConfigs } from '../data/mine/mineConfigs';
import { monsters } from '../data/monsters/monsters';
import { regionMonsterMap } from '../data/mysticalRegion/monsters';
import type { EnemyDifficulty } from '../types/entity';
import type { RecipeDifficulty } from '../types/RecipeDifficulty';
import { rarities } from '../types/rarity';
import { realmProgress, realms } from '../types/realm';

interface MaterialSource {
  key: string;
  difficulty: number;
  waitMonths: number;
  label: string;
}

export interface MaterialSourceProfile {
  difficulty: number;
  waitMonths: number;
  sourceCount: number;
  easiestSource: string;
}

const enemyDifficulties: EnemyDifficulty[] = [
  'veryeasy', 'easy', 'mediumEasy', 'medium', 'medium+', 'mediumhard',
  'hard', 'hard+', 'veryhard', 'veryhard+', 'veryhard++', 'veryhard+++', 'veryhard++++',
];
const recipeDifficulties: RecipeDifficulty[] = [
  'easy', 'medium', 'hard', 'veryhard', 'veryhard+', 'extreme',
];

let cachedSources: Map<string, MaterialSource[]> | undefined;

/** Index the same authored source categories displayed on Compendium material pages. */
const getSourceIndex = (): Map<string, MaterialSource[]> => {
  if (cachedSources) return cachedSources;
  const sources = new Map<string, MaterialSource[]>();
  const add = (itemName: string, key: string, difficulty: number, label: string, waitMonths = 0) => {
    const entries = sources.get(itemName) ?? [];
    if (!entries.some((entry) => entry.key === key)) {
      entries.push({ key, difficulty, waitMonths, label });
      sources.set(itemName, entries);
    }
  };

  const regionBosses = new Set(
    Object.values(regionMonsterMap).flatMap((region) => region.boss?.map((enemy) => enemy.name) ?? []),
  );
  const regionElites = new Set(
    Object.values(regionMonsterMap).flatMap((region) => region.elite?.map((enemy) => enemy.name) ?? []),
  );
  const timedEncounters = new Map<string, { min: number; max: number }>(
    locations.flatMap((location) =>
      (location.mapEvents ?? []).map((event) => [event.name, event.cooldown] as [string, { min: number; max: number }]),
    ),
  );
  for (const monster of monsters) {
    if (monster.hideFromCompendium) continue;
    const combatDifficulty = enemyDifficulties.indexOf(monster.difficulty);
    const regionDifficulty = regionBosses.has(monster.name) ? 3.5 : regionElites.has(monster.name) ? 1.2 : 0;
    const cooldown = timedEncounters.get(monster.name);
    // A request begins at an arbitrary point in a recurring encounter cycle.
    const waitMonths = cooldown
      ? (cooldown.min ** 2 + cooldown.min * cooldown.max + cooldown.max ** 2) /
        (3 * (cooldown.min + cooldown.max))
      : 0;
    for (const drop of monster.drops) {
      // Conditional quest rewards are not a repeatable source for sect workers.
      if (drop.condition && drop.condition !== '1') continue;
      const scarcity = 1.2 / Math.max(0.05, drop.chance * Math.max(1, drop.amount));
      add(
        drop.item.name,
        `beast:${monster.name}:${monster.realm}`,
        1.25 + combatDifficulty * 0.17 + regionDifficulty + scarcity,
        monster.name,
        waitMonths,
      );
    }
  }

  for (const realm of realms) {
    for (const crop of crops[realm]) {
      const growth = Math.max(1, crop.growthDays / Math.max(1, crop.yield));
      add(crop.item, `crop:${realm}:${crop.item}`, 1 + growth / 90, 'Herb Field');
    }
  }

  for (const config of Object.values(mineConfigs)) {
    for (const realm of realms) {
      for (const progress of realmProgress) {
        const chambers = (config.chambers[realm]?.[progress] ?? []).filter((chamber) => !chamber.isUnique);
        const chamberWeight = (rarity: number, spawnWeight?: number) =>
          spawnWeight ?? Math.max(0, rarities.length - rarity);
        const totalWeight = chambers.reduce(
          (total, chamber) => total + chamberWeight(rarities.indexOf(chamber.rarity), chamber.spawnWeight),
          0,
        );
        const seenChambers = new Set<string>();
        for (const chamber of chambers) {
          if (seenChambers.has(chamber.name)) continue;
          seenChambers.add(chamber.name);
          const chamberChance = chambers
            .filter((candidate) => candidate.name === chamber.name)
            .reduce((chance, candidate) =>
              chance + chamberWeight(rarities.indexOf(candidate.rarity), candidate.spawnWeight), 0) /
            Math.max(1, totalWeight);
          const itemChance = (itemWeight: number, allWeight: number, draws: number) =>
            1 - Math.pow(1 - itemWeight / Math.max(1, allWeight), draws);
          const score = (chance: number) => 1.2 + Math.log2(1 / Math.max(0.001, chance)) * 0.7;
          if (chamber.kind === 'ore') {
            const allWeight = chamber.ores.reduce((total, ore) => total + rarities.length - rarities.indexOf(ore.rarity), 0);
            for (const ore of chamber.ores) {
              const weight = rarities.length - rarities.indexOf(ore.rarity);
              add(ore.item, `mine:${config.id}:${realm}:${progress}:${chamber.name}`,
                score(chamberChance * itemChance(weight, allWeight, chamber.quantity)), chamber.name);
            }
          } else if (chamber.kind === 'random') {
            const allWeight = chamber.items.reduce((total, item) => total + rarities.length - rarities.indexOf(item.rarity), 0);
            for (const drop of chamber.items) {
              const weight = rarities.length - rarities.indexOf(drop.rarity);
              add(drop.item.name, `mine:${config.id}:${realm}:${progress}:${chamber.name}`,
                score(chamberChance * itemChance(weight, allWeight, chamber.quantity)), chamber.name);
            }
          } else if (chamber.kind === 'vein') {
            add(chamber.ore, `mine:${config.id}:${realm}:${progress}:${chamber.name}`,
              score(chamberChance), chamber.name);
          }
        }
      }
    }
  }

  for (const location of locations) {
    for (const building of location.buildings ?? []) {
      if (building.kind !== 'favourExchange' && building.kind !== 'market') continue;
      for (const realm of realms) {
        for (const item of [...building.itemPool[realm], ...(building.reputationPool?.[realm] ?? [])]) {
          add(item.name, `shop:${location.name}:${building.kind}`, 1.25, location.name);
        }
      }
    }
  }

  for (const guild of guilds) {
    for (const item of Object.values(guild.rankShop).flat()) {
      add(item.name, `guild:${guild.name}`, 1.4, guild.name);
    }
  }

  for (const recipe of recipes) {
    if (recipe.hideFromCompendium) continue;
    // Craftable materials use the recipe's work, not the number of ingredient types.
    const difficulty = 1 + recipeDifficulties.indexOf(recipe.difficulty) * 0.25;
    add(recipe.baseItem.name, `recipe:${recipe.name}`, difficulty, recipe.name);
    add(recipe.perfectItem.name, `recipe:${recipe.name}`, difficulty + 0.5, recipe.name);
  }

  for (const realm of realms) {
    for (const entry of auctionItemPool[realm]) {
      add(entry.item.name, `auction:${realm}`, 2.5, 'Auction');
    }
    for (const item of uncutStones[realm]?.items ?? []) {
      add(item.name, `jade:${realm}`, 2, 'Jade Cutting');
    }
    for (const item of shugouChasmNormalDrops[realm]) {
      add(item.name, `chasm:${realm}:normal`, 2, 'Shugou Chasm');
    }
    for (const item of shugouChasmRareDrops[realm]) {
      add(item.name, `chasm:${realm}:rare`, 3.2, 'Shugou Chasm');
    }
  }

  for (const star of fallenStars) {
    for (const reward of star.rewardPool) {
      add(reward.name, `star:${star.name}`, 3, star.name);
    }
  }

  for (const character of Object.values(characterMap)) {
    for (const definition of character.definitions) {
      if (definition.kind === 'enemy') continue;
      for (const shop of definition.shopInteraction ?? []) {
        for (const realm of realms) {
          for (const item of shop.stock[realm]) {
            add(item.name, `merchant:${character.name}:${realm}`, 1.3, character.name);
          }
        }
      }
    }
  }

  cachedSources = sources;
  return sources;
};

export const getMaterialSourceProfile = (itemName: string): MaterialSourceProfile | undefined => {
  const sources = getSourceIndex().get(itemName);
  if (!sources?.length) return undefined;
  const easiest = sources.reduce((best, source) =>
    source.difficulty + source.waitMonths < best.difficulty + best.waitMonths ? source : best);
  return {
    difficulty: easiest.difficulty,
    waitMonths: easiest.waitMonths,
    sourceCount: sources.length,
    easiestSource: easiest.label,
  };
};
