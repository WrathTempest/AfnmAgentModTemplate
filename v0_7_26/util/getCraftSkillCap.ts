import { Realm, RealmProgress, realms } from '../types/realm';

const BASE_CRAFT_SKILL_PER_REALM = 200;

const realmProgressMultiplier: Record<RealmProgress, number> = {
  Early: 0.3,
  Middle: 0.6,
  Late: 1.0,
};

/**
 * Calculate the craft skill cap for a given realm and realm progress.
 * Players stop earning craft skill from recipes at or below this cap.
 * The cap is based on realm and progress within that realm:
 *
 * @param realm - The cultivation realm
 * @param realmProgress - The progress within the realm (Early, Middle, Late)
 * @returns The craft skill cap for that realm/progress combination
 */
export const getCraftSkillCap = (realm: Realm, realmProgress: RealmProgress): number => {
  // Mundane recipes share Body Forging's craft-skill caps at each progress tier.
  const realmIndex = Math.max(1, realms.indexOf(realm));
  const progressMultiplier = realmProgressMultiplier[realmProgress];

  // Body Forging is at index 1, Meridian Opening at index 2, etc.
  // Formula: previous realm's Late cap + (BASE * progress multiplier)
  return Math.floor(BASE_CRAFT_SKILL_PER_REALM * (realmIndex - 1 + progressMultiplier));
};

/**
 * Check if the player should still earn craft skill from this recipe.
 * Returns true if the player's craft skill is below the recipe's cap.
 *
 * @param recipeRealm - The realm of the recipe
 * @param recipeRealmProgress - The realm progress of the recipe
 * @param playerCraftSkill - The player's current craft skill value
 * @returns true if player should earn skill (craft skill < recipe cap), false otherwise
 */
export const isRecipeUnderCap = (
  recipeRealm: Realm,
  recipeRealmProgress: RealmProgress,
  playerCraftSkill: number,
): boolean => {
  const recipeCap = getCraftSkillCap(recipeRealm, recipeRealmProgress);

  // Show indicators and award skill if player's craft skill is below this recipe's cap
  return playerCraftSkill < recipeCap;
};

/**
 * Check if a player's current craft skill is at or above their realm cap.
 * When true, basic/perfect crafts can be instant-crafted without manual completion.
 *
 * @param craftSkill - The player's current craft skill
 * @param realm - The player's current realm
 * @param realmProgress - The player's current realm progress
 * @returns true if at or above cap, false otherwise
 */
export const isAtOrAboveCraftSkillCap = (
  craftSkill: number,
  realm: Realm,
  realmProgress: RealmProgress,
): boolean => {
  const cap = getCraftSkillCap(realm, realmProgress);
  return craftSkill >= cap;
};

/**
 * Check if a recipe is from a realm/progress at or below the player's current realm/progress.
 * Used to determine if instant crafting should be allowed for recipes below the player's level.
 *
 * @param recipeRealm - The realm of the recipe
 * @param recipeRealmProgress - The realm progress of the recipe
 * @param playerRealm - The player's current realm
 * @param playerRealmProgress - The player's current realm progress
 * @returns true if recipe realm is at or below player realm, false otherwise
 */
export const isRecipeAtOrBelowPlayerRealm = (
  recipeRealm: Realm,
  recipeRealmProgress: RealmProgress,
  playerRealm: Realm,
  playerRealmProgress: RealmProgress,
): boolean => {
  const recipeRealmIndex = realms.indexOf(recipeRealm);
  const playerRealmIndex = realms.indexOf(playerRealm);

  if (recipeRealmIndex !== playerRealmIndex) {
    return recipeRealmIndex < playerRealmIndex;
  }

  return getCraftSkillCap(recipeRealm, recipeRealmProgress) <=
    getCraftSkillCap(playerRealm, playerRealmProgress);
};
