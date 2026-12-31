import { researchableMap } from '../../data/items/researchable';
import { researchDaysForName } from '../../data/research/researchConfig';
import { Item, RecipeItem } from '../../types/item';
import { getRecipeDisplayItem } from '../../util/recipeDisplayItem';
import { itemMap } from '../../data/items/items';
import { Realm, realms } from '../../types/realm';
import { CalendarState, InventoryState, ResearchQueueEntry } from '../../types/reduxState';

export interface ResearchableMaterial {
  item: Item;
  recipes: RecipeItem[];
}

const minRealmIndex = (recipes: RecipeItem[]): number => {
  let min = Infinity;
  for (const recipe of recipes) {
    const idx = recipe.realm === 'any' ? 0 : realms.indexOf(recipe.realm as Realm);
    if (idx >= 0) min = Math.min(min, idx);
  }
  return min === Infinity ? 0 : min;
};

/** Materials the player holds that still have recipes to uncover, excluding any
 *  already loaded into the vault. Sorted by the lowest realm they can teach. */
export const getResearchableMaterials = (
  inventory: InventoryState,
  queue: ResearchQueueEntry[],
): ResearchableMaterial[] => {
  const queued = new Set(queue.map((e) => e.material));
  const output: ResearchableMaterial[] = [];

  for (const held of inventory.items) {
    if (queued.has(held.name)) continue;
    const researchable = researchableMap[held.name];
    if (!researchable) continue;

    const unknown = researchable.filter(
      (recipe) => !inventory.recipes.some((known) => known.name === recipe.name),
    );
    if (unknown.length === 0) continue;

    const item = itemMap[held.name];
    if (!item) continue;

    output.push({ item, recipes: unknown });
  }

  output.sort((a, b) => minRealmIndex(a.recipes) - minRealmIndex(b.recipes));
  return output;
};

/** Research days left on an entry, ignoring the glyph speed multiplier. */
export const entryResearchDays = (entry: ResearchQueueEntry): number =>
  entry.remaining.reduce((sum, name) => sum + researchDaysForName(name), 0) - entry.progress;

/** Calendar days an entry takes at the given speed multiplier. An entry with
 *  nothing left to research is only waiting to be collected, so it takes none. */
export const entryCalendarDays = (entry: ResearchQueueEntry, speed: number): number =>
  entry.remaining.length === 0 ? 0 : Math.max(1, Math.ceil(entryResearchDays(entry) / speed));

/** Recipes this entry has uncovered and is holding for the player to unveil.
 *  Entries saved before the field existed restore without it, so every read
 *  goes through here rather than touching `discovered` directly. */
export const entryDiscovered = (entry: ResearchQueueEntry): string[] => entry.discovered ?? [];

/** True while the queue card can still hand the material back to the player.
 *  An entry with uncovered recipes must be unveiled first, and an entry with no
 *  recipes left is already waiting for that unveiling. */
export const entryCanBeCancelled = (entry: ResearchQueueEntry): boolean =>
  entry.remaining.length > 0 && entryDiscovered(entry).length === 0;

/** Every recipe the vault has uncovered that the player has not yet unveiled. */
export const pendingDiscoveries = (queue: ResearchQueueEntry[]): string[] =>
  queue.flatMap(entryDiscovered);

/** At-a-glance state of the vault, for the map and the month summary: how many
 *  discoveries are waiting to be unveiled, and how long the queue has left. */
export const getResearchPreview = (
  queue: ResearchQueueEntry[],
  speed: number,
): { readyCount: number; daysRemaining: number; hasQueue: boolean } => ({
  readyCount: pendingDiscoveries(queue).length,
  daysRemaining: queue.reduce((sum, entry) => sum + entryCalendarDays(entry, speed), 0),
  hasQueue: queue.some((entry) => entry.remaining.length > 0),
});

/** The item a recipe produces, which is what the queue silhouettes tease. The
 *  recipe's own icon is the same scroll for every recipe, so it says nothing.
 *  Mirrors how RecipesComponent picks the item a recipe is filed under. */
export const researchResultItem = (recipe: RecipeItem): Item => getRecipeDisplayItem(recipe);

/** Seconds between one research discovery starting its reveal and the next.
 *  Must match STAGGER_S in ResearchUnveilDialog.tsx. */
export const UNVEIL_STAGGER_S = 0.18;
/** Seconds one research discovery takes from silhouette to finished item.
 *  Must match REVEAL_S in ResearchUnveilDialog.tsx. */
export const UNVEIL_REVEAL_S = 1.3;
/** Fraction of one discovery's reveal at which its shell has burnt off and the
 *  item inside has fully resolved, so the per-tile 'TakeItem' cue lands exactly
 *  there. Matches the '72%' keyframe of `researchUnveilItem` in
 *  ResearchUnveilDialog.tsx. */
export const UNVEIL_REVEAL_SFX_FRACTION = 0.72;

/** Delay (seconds from mount) at which the 'TakeItem' SFX should fire for a
 *  given tile in the research unveil dialog, so each new item arriving on its
 *  own animation gets its own sound (separate from the opening 'Destiny'
 *  fanfare). */
export const unveilRevealSfxDelay = (index: number): number =>
  index * UNVEIL_STAGGER_S + UNVEIL_REVEAL_S * UNVEIL_REVEAL_SFX_FRACTION;

export interface GameDate {
  year: number;
  month: number;
  day: number;
}

/** The date `offset` calendar days from now, rolling months the way advanceDays does. */
export const dateAfterDays = (calendar: CalendarState, offset: number): GameDate => {
  let day = calendar.day + offset;
  let month = calendar.month;
  let year = calendar.year;
  while (day > 30) {
    day -= 30;
    month += 1;
    if (month === 13) {
      month = 1;
      year += 1;
    }
  }
  return { year, month, day };
};

/** Day offsets at which a new month begins, out to `totalDays` from now. */
export const monthBoundaryOffsets = (calendar: CalendarState, totalDays: number): number[] => {
  const offsets: number[] = [];
  for (let offset = 31 - calendar.day; offset <= totalDays; offset += 30) {
    offsets.push(offset);
  }
  return offsets;
};
