import type {
  ManifestationAspect,
  ManifestationQuest,
  ManifestationQuestKind,
} from '../../../types/breakthrough';
import type { Quest } from '../../../types/quest';
import type { EventStep } from '../../../types/event';
import type { Item, RecipeItem } from '../../../types/item';
import type { Realm } from '../../../types/realm';
import type {
  GameLocation,
  GuildBuilding,
  RequestBoardBuilding,
} from '../../../types/location';
import { questMap } from '../../quests/quests';
import { guildMap } from '../../guilds/guilds';
import { itemMap } from '../../items/items';
import { evalExp } from '../../../util/evalExpNoFloor';
import { findBuilding } from '../actions/shared';
import type { ManifestationRng } from '../actions/actionTypes';

const distance = (a: GameLocation, b: GameLocation): number =>
  Math.hypot(a.position.x - b.position.x, a.position.y - b.position.y);

const conditionPasses = (condition: string, flags: Record<string, number>): boolean =>
  !condition || evalExp(condition, flags) > 0;

const asRecipe = (name: string | undefined): RecipeItem | undefined => {
  if (!name) return undefined;
  const item = itemMap[name];
  if (!item || item.kind !== 'recipe') return undefined;
  return item;
};

interface QuestEvidence {
  craft?: { product?: string; ingredient?: string };
  hunt?: { beast: string; location?: string };
}

/** Recursively scan event steps for the first crafting recipe and first combat enemy. */
const walkEventSteps = (
  steps: EventStep[],
  eventLocation: string | undefined,
  acc: QuestEvidence,
): void => {
  for (const step of steps) {
    switch (step.kind) {
      case 'crafting': {
        if (!acc.craft) {
          const recipe = asRecipe(step.recipe);
          if (recipe) {
            acc.craft = {
              product: recipe.baseItem?.name,
              ingredient: recipe.ingredients?.[0]?.item.name,
            };
          }
        }
        break;
      }
      case 'combat': {
        if (!acc.hunt) {
          const beast = step.enemies?.[0]?.name;
          if (beast) acc.hunt = { beast, location: eventLocation };
        }
        walkEventSteps(step.victory ?? [], eventLocation, acc);
        walkEventSteps(step.defeat ?? [], eventLocation, acc);
        break;
      }
      case 'conditional': {
        for (const branch of step.branches) walkEventSteps(branch.children, eventLocation, acc);
        break;
      }
      case 'choice': {
        for (const choice of step.choices) walkEventSteps(choice.children, eventLocation, acc);
        break;
      }
      default:
        break;
    }
  }
};

interface Classification {
  kind: ManifestationQuestKind;
  product?: string;
  ingredient?: string;
  beast?: string;
  /** Hunting target location, from the combat event. Undefined for kill-only quests. */
  huntLocation?: string;
}

/**
 * Classify a real quest as crafting or hunting by scanning its steps (and the
 * event trees nested inside them). Crafting evidence wins over hunting when
 * both are present. Returns null when neither is found.
 */
const resolveAndClassify = (quest: Quest): Classification | null => {
  const acc: QuestEvidence = {};
  let killBeast: string | undefined;
  for (const step of quest.steps) {
    if (step.kind === 'event' || step.kind === 'explorationEvent') {
      walkEventSteps(step.event.steps, step.event.location, acc);
    } else if (step.kind === 'speakToCharacter') {
      walkEventSteps(step.event, undefined, acc);
    } else if (step.kind === 'kill') {
      if (!killBeast) killBeast = step.enemy;
    }
  }
  if (acc.craft) {
    return { kind: 'crafting', product: acc.craft.product, ingredient: acc.craft.ingredient };
  }
  if (acc.hunt) {
    return { kind: 'hunting', beast: acc.hunt.beast, huntLocation: acc.hunt.location };
  }
  if (killBeast) return { kind: 'hunting', beast: killBeast };
  return null;
};

/** Nearest discovered location (to `from`) satisfying a predicate, or undefined. */
const nearestMatching = (
  from: GameLocation,
  discovered: GameLocation[],
  pred: (l: GameLocation) => boolean,
): GameLocation | undefined => {
  return discovered
    .filter(pred)
    .sort((a, b) => distance(from, a) - distance(from, b))[0];
};

const locationHasBeast = (location: GameLocation, beast: string): boolean =>
  (location.enemies ?? []).some((e) => e.enemy.name === beast);

const hasMarket = (location: GameLocation): boolean => !!findBuilding(location, 'market');
const hasBeasts = (location: GameLocation): boolean => (location.enemies?.length ?? 0) > 0;

/**
 * Decide where a crafting quest gathers its materials: a discovered market if
 * one exists, otherwise a beast location to hunt them from. Returns the chosen
 * target location and source, or null when neither is available.
 */
const chooseCraftingTarget = (
  giver: GameLocation,
  discovered: GameLocation[],
): { target: GameLocation; source: 'market' | 'hunt' } | null => {
  const market = nearestMatching(giver, discovered, hasMarket);
  if (market) return { target: market, source: 'market' };
  const hunt = nearestMatching(giver, discovered, hasBeasts);
  if (hunt) return { target: hunt, source: 'hunt' };
  return null;
};

/** Build a crafting quest from resolved nouns, or null if no gather site exists. */
const buildCraftingQuest = (
  giver: GameLocation,
  discovered: GameLocation[],
  product: string | undefined,
  ingredient: string | undefined,
  questName: string | undefined,
): ManifestationQuest | null => {
  if (!product) return null;
  const choice = chooseCraftingTarget(giver, discovered);
  if (!choice) return null;
  return {
    kind: 'crafting',
    phase: 'travelToObjective',
    giverLocationName: giver.name,
    targetLocationName: choice.target.name,
    materialSource: choice.source,
    product,
    ingredient,
    questName,
  };
};

/** Build a hunting quest, resolving the beast's habitat when the quest gave no location. */
const buildHuntingQuest = (
  giver: GameLocation,
  discovered: GameLocation[],
  beast: string | undefined,
  huntLocation: string | undefined,
  questName: string | undefined,
): ManifestationQuest | null => {
  if (!beast) return null;
  let target: GameLocation | undefined;
  if (huntLocation) target = discovered.find((l) => l.name === huntLocation);
  if (!target) target = nearestMatching(giver, discovered, (l) => locationHasBeast(l, beast));
  if (!target) return null;
  return {
    kind: 'hunting',
    phase: 'travelToObjective',
    giverLocationName: giver.name,
    targetLocationName: target.name,
    beast,
    questName,
  };
};

/** Gather candidate quest names available at this location's board and guild. */
const candidateQuestNames = (
  location: GameLocation,
  playerRealm: Realm,
  flags: Record<string, number>,
  guildRanks: Record<string, number>,
): string[] => {
  const names: string[] = [];
  const board = findBuilding(location, 'requestBoard') as RequestBoardBuilding | undefined;
  if (board) {
    for (const req of board.requests?.[playerRealm] ?? []) {
      if (conditionPasses(req.condition, flags)) names.push(req.quest);
    }
  }
  const guildBuilding = findBuilding(location, 'guild') as GuildBuilding | undefined;
  if (guildBuilding) {
    const guild = guildMap[guildBuilding.guild];
    if (guild) {
      const rank = guildRanks[guildBuilding.guild] ?? 0;
      for (const [rankStr, missions] of Object.entries(guild.rankQuests)) {
        if (Number(rankStr) > rank) continue;
        for (const mission of missions) {
          if (conditionPasses(mission.condition, flags)) names.push(mission.quest);
        }
      }
    }
  }
  return names;
};

export interface PickQuestArgs {
  location: GameLocation;
  playerRealm: Realm;
  focus: ManifestationAspect;
  flags: Record<string, number>;
  discovered: GameLocation[];
  knownRecipes: Item[];
  guildRanks: Record<string, number>;
  /** True when a real quest of this name is locked from replaying (within a year). */
  isLocked: (key: string) => boolean;
  rng: ManifestationRng;
}

/** Synthesise a quest from real nouns when no posted quest cleanly resolves. */
const synthesizeQuest = (args: PickQuestArgs): ManifestationQuest | null => {
  const { location, focus, discovered, knownRecipes, rng } = args;
  const tryCraft = (): ManifestationQuest | null => {
    const recipe = knownRecipes.find((r): r is RecipeItem => r.kind === 'recipe');
    if (!recipe) return null;
    return buildCraftingQuest(
      location,
      discovered,
      recipe.baseItem?.name ?? recipe.name,
      recipe.ingredients?.[0]?.item.name,
      undefined,
    );
  };
  const tryHunt = (): ManifestationQuest | null => {
    const site = nearestMatching(location, discovered, hasBeasts);
    if (!site) return null;
    const beast = site.enemies?.[0]?.enemy.name;
    return buildHuntingQuest(location, discovered, beast, site.name, undefined);
  };
  const craftFirst = focus === 'creativity' || (focus !== 'agency' && rng.nextBoolean());
  const order = craftFirst ? [tryCraft, tryHunt] : [tryHunt, tryCraft];
  for (const attempt of order) {
    const quest = attempt();
    if (quest) return quest;
  }
  return null;
};

/**
 * Pick a quest for the manifestation at a board/guild location. Resolves a real
 * posted quest where it cleanly classifies and its objective is reachable in the
 * discovered set; otherwise synthesises one from real recipes/beasts. Returns
 * null only when nothing can be assembled (caller leaves the manifestation idle).
 */
export const pickQuestAtLocation = (args: PickQuestArgs): ManifestationQuest | null => {
  const { location, playerRealm, focus, flags, discovered, guildRanks, isLocked, rng } = args;

  const names = candidateQuestNames(location, playerRealm, flags, guildRanks);
  const built: ManifestationQuest[] = [];
  for (const name of names) {
    if (isLocked(`quest:${name}`)) continue;
    const quest = questMap[name];
    if (!quest) continue;
    const classified = resolveAndClassify(quest);
    if (!classified) continue;
    const candidate =
      classified.kind === 'crafting'
        ? buildCraftingQuest(
            location,
            discovered,
            classified.product,
            classified.ingredient,
            quest.name,
          )
        : buildHuntingQuest(
            location,
            discovered,
            classified.beast,
            classified.huntLocation,
            quest.name,
          );
    if (candidate) built.push(candidate);
  }

  if (built.length > 0) {
    // Focus-weighted pick: the favoured kind gets the lighter (winning) score.
    const favouredKind: ManifestationQuestKind =
      focus === 'agency' ? 'hunting' : 'crafting';
    const weighted = built.map((quest) => ({
      quest,
      score: rng.next() / (quest.kind === favouredKind ? 0.6 : 0.2),
    }));
    weighted.sort((a, b) => a.score - b.score);
    return weighted[0].quest;
  }

  return synthesizeQuest(args);
};
