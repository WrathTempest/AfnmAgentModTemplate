import { RecipeHarmonyType, recipeHarmonyTypeToName } from '../../types/crafting';
import { RecipeItem } from '../../types/item';
import { Realm, RealmProgress, realms } from '../../types/realm';
import { researchGlyphItems } from '../items/tokens/researchGlyphs';
import { spiritCoreMap } from '../items/material/spiritCore';
import { realmbreakerCoreMap } from '../items/material/realmbreakerCore';
import { shadowCoreMap } from '../items/material/shadowCore';

/** Floor on the inscription's difficulty realm. Anything earlier than this
 *  still has the player solving a glyph challenge that is well beyond their
 *  cultivation, so the recipe borrows the next realm up rather than handing
 *  them a craft sized for their own. */
const MIN_GLYPH_INSCRIPTION_REALM: Realm = 'coreFormation';

/** What a node glyph costs, in cores of the player's own realm: the qi the
 *  finished glyph routes, and the unruly qi that cuts its channels. */
const glyphIngredients = (realm: Realm) => [
  { item: shadowCoreMap[realm], quantity: 1 },
  { item: spiritCoreMap[realm], quantity: 1 },
  { item: realmbreakerCoreMap[realm], quantity: 1 },
];

/** Lift a player's realm up to the inscription floor when they are still below
 *  it, so a mortal run never inscribes a glyph against a mundane craft. */
const inscriptionRealm = (realm: Realm): Realm => {
  const floorIndex = realms.indexOf(MIN_GLYPH_INSCRIPTION_REALM);
  const realmIndex = realms.indexOf(realm);
  return realmIndex < floorIndex ? MIN_GLYPH_INSCRIPTION_REALM : realm;
};

/**
 * The recipe for one of the research vault's node glyphs. It is built fresh
 * each time the player opens a node so its realm and realm progress track the
 * player's own, keeping the craft at full difficulty however far they advance.
 * Nothing is produced: a sublime result inscribes the glyph (see
 * researchSlice.inscribeResearchGlyph) and anything short of that leaves the
 * node as it was, so the materials are spent either way.
 */
export const buildResearchGlyphRecipe = (
  harmony: RecipeHarmonyType,
  realm: Realm,
  realmProgress: RealmProgress,
): RecipeItem => {
  const glyph = researchGlyphItems[harmony];
  const recipeRealm = inscriptionRealm(realm);
  return {
    kind: 'recipe',
    name: `${glyph.name} Inscription`,
    displayName: glyph.name,
    description: glyph.description,
    icon: glyph.icon,
    stacks: 1,
    rarity: glyph.rarity,
    realm: recipeRealm,
    realmProgress,
    difficulty: 'extreme',
    baseItem: glyph,
    perfectItem: glyph,
    sublimeItem: glyph,
    perfectionEffectOverride: 'none',
    harmonyTypeOverride: harmony,
    // A node glyph is meant to be well beyond an ordinary craft of the same
    // realm, so it asks three times the usual Completion and Perfection.
    complexityMultiplier: 3,
    hideFromCompendium: true,
    skipUpdateCraftedState: true,
    ingredients: glyphIngredients(realm),
    isSublimeCraft: true,
    researchGlyphHarmony: harmony,
  };
};

export const researchGlyphName = (harmony: RecipeHarmonyType): string =>
  researchGlyphItems[harmony].name;

export const researchGlyphHarmonyName = (harmony: RecipeHarmonyType): string =>
  recipeHarmonyTypeToName[harmony];
