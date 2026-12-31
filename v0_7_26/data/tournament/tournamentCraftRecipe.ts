import type { RecipeHarmonyType } from '../../types/crafting';
import type { CraftingItem, RecipeItem } from '../../types/item';
import type { Realm, RealmProgress } from '../../types/realm';
import { realmToTier } from '../../types/realm';
import type { TournamentPillId } from '../../types/tournament';
import { resolveEnglish, tr } from '../../util/translation';
import { TOURNAMENT_PILLS, pillEffectLine } from './tournamentPills';
import { getUnlockedHarmonies, harmonyConfigs } from '../../harmony';
import { harmonyComplexity, type HarmonyComplexity } from './tournamentCraftRound';

import spiritGrassIcon from '../../assets/item/material/lesserSpiritGrass.png';
import crystallisedQiIcon from '../../assets/item/material/crystallizedQi.png';
import solventVialIcon from '../../assets/item/material/distillationVial.png';

/** Keep at least one taught harmony at ordinary cost after its own sublime multiplier. */
export function playerBenchComplexity(
  seed: number,
  roundIndex: number,
  flags: Record<string, number>,
): HarmonyComplexity {
  const board = harmonyComplexity(seed, roundIndex);
  const unlocked = getUnlockedHarmonies(flags);
  const cost = (harmony: RecipeHarmonyType) =>
    board[harmony] * harmonyConfigs[harmony].complexityMultiplier;
  const cheapest = unlocked.reduce((best, harmony) =>
    cost(harmony) < cost(best) ? harmony : best,
  );
  if (cost(cheapest) > 1) {
    board[cheapest] = 1 / harmonyConfigs[cheapest].complexityMultiplier;
  }
  return board;
}

/**
 * What a competitor makes in a crafting round.
 *
 * The arena lays out the bench: the reagents are provided, the cauldron is theirs
 * for the duration, and what comes off it is a pill they take on the spot. Nothing
 * the recipe touches comes out of the player's own stores and nothing it produces
 * reaches the inventory. What matters is the quality, which is what the judges score
 * and what decides how strong the pill turns out to be.
 *
 * Built fresh each round rather than declared: the harmony is whatever the competitor
 * committed to on the board, and the realm is the card's, so one recipe covers every
 * pill at every realm a bracket is ever run at.
 */

/**
 * The reagents the arena sets out on the bench. They are never checked against the player's
 * stores and never refunded into them: the crafting screen draws them into the pot as the
 * craft fills, and that is the whole of what they are for.
 */
const contestReagents = (realm: Realm): { item: CraftingItem; quantity: number }[] => [
  {
    item: {
      kind: 'material',
      name: 'Contest Spirit Grass',
      displayName: tr('Spirit Grass'),
      description: tr(
        'A bundle of grass cut that morning, damp where the stems were snapped. The arena provides it by the armful.',
      ),
      icon: spiritGrassIcon,
      stacks: 1,
      rarity: 'qitouched',
      realm,
    },
    quantity: 3,
  },
  {
    item: {
      kind: 'material',
      name: 'Contest Crystallised Qi',
      displayName: tr('Crystallised Qi'),
      description: tr(
        'A thumb of clear qi, cold enough to numb the fingers holding it. It sweats in the heat coming off the bench.',
      ),
      icon: crystallisedQiIcon,
      stacks: 1,
      rarity: 'qitouched',
      realm,
    },
    quantity: 2,
  },
  {
    item: {
      kind: 'material',
      name: 'Contest Solvent Vial',
      displayName: tr('Solvent Vial'),
      description: tr(
        'A stoppered vial of clear solvent, measured out to the mouthful. The stopper comes away with a wet pop.',
      ),
      icon: solventVialIcon,
      stacks: 1,
      rarity: 'qitouched',
      realm,
    },
    quantity: 2,
  },
];

/** The nominal result of a contest craft: a pill of the chosen kind, never banked. */
const contestPillItem = (pill: TournamentPillId, realm: Realm, tier: string): CraftingItem => {
  const meta = TOURNAMENT_PILLS[pill];
  return {
    kind: 'material',
    name: `Contest ${meta.id} Pill (${tier})`,
    displayName: meta.name,
    description: pillEffectLine(pill),
    icon: meta.icon,
    stacks: 1,
    rarity: 'qitouched',
    realm,
  };
};

/**
 * The recipe for one competitor's round. `tournamentPill` marks it as a contest
 * piece, which is what tells the crafting screen to score it against the opponent
 * and hand the bracket back instead of banking the result.
 */
export const buildTournamentCraftRecipe = (
  pill: TournamentPillId,
  harmony: RecipeHarmonyType,
  realm: Realm,
  /**
   * How demanding the round has made this harmony. Scales the Completion and Perfection the
   * piece asks for, which is the whole of what choosing a harmony decides: every competitor
   * is judged against the same piece, so all a harmony changes is the work behind it.
   */
  complexity: number,
  /** Quality the piece has to reach to take the round, which is the mark the Judges bar
   *  on the bench counts up to. */
  neededQuality: number,
  realmProgress: RealmProgress = 'Middle',
): RecipeItem => {
  const tier = realmToTier[realm];
  const item = contestPillItem(pill, realm, tier);
  return {
    kind: 'recipe',
    name: `Contest Pill Recipe: ${resolveEnglish(TOURNAMENT_PILLS[pill].name)} (${tier})`,
    displayName: TOURNAMENT_PILLS[pill].name,
    description: pillEffectLine(pill),
    icon: TOURNAMENT_PILLS[pill].icon,
    stacks: 1,
    rarity: 'qitouched',
    realm,
    realmProgress,
    difficulty: 'hard',
    baseItem: item,
    perfectItem: item,
    sublimeItem: item,
    // The judges score the harmony, so the piece is graded on quality however
    // ordinary a pill of this kind would normally be.
    perfectionEffectOverride: 'quality',
    harmonyTypeOverride: harmony,
    hideFromCompendium: true,
    skipUpdateCraftedState: true,
    ingredients: contestReagents(realm),
    complexityMultiplier: complexity,
    isSublimeCraft: true,
    canOvercraft: true,
    tournamentPill: pill,
    // The judges' mark, carried on the bench beside Completion and Perfection. Perfection
    // is what the player works and quality is what the judges count, and the two read
    // nothing like each other, so without this the player cannot tell a winning piece
    // from a losing one until the lid comes off.
    customThreshold: {
      name: tr('Judges'),
      threshold: neededQuality,
      tooltip: tr(
        'You need <num>{needed}</num> quality tiers to progress in the tournament. Additionally, for each quality tier you will gain <num>1</num> stack of your chosen pill for the rest of the tournament.',
      ),
    },
  };
};
