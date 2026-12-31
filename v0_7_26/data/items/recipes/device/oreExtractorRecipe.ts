import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { Realm } from '../../../../types/realm';
import {
  oreExtractorMap,
  oreExtractorMapPlus,
  oreExtractorMapS,
} from '../../oreExtractor/oreExtractors';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';

/**
 * Build an ore extractor recipe for a realm. The base craft yields the plain
 * extractor, a perfect craft the + grade and a sublime craft the S grade.
 * Extractors use quality perfection (see recipePerfectionEffect), so a fancier
 * craft also raises the grade's extraction speed via the item's quality tier.
 */
const buildRecipe = (realm: Realm): RecipeItem => ({
  kind: 'recipe',
  baseItem: oreExtractorMap[realm],
  perfectItem: oreExtractorMapPlus[realm],
  sublimeItem: oreExtractorMapS[realm],
  ingredients: [
    { item: spiritCoreMap[realm], quantity: 1 },
    { item: artefactBlankMap[realm], quantity: 2 },
  ],
  name: `${oreExtractorMap[realm].name} Recipe`,
  description: 'A recipe for an ore extraction device.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm,
  realmProgress: 'Late',
  difficulty: 'veryhard',
});

// Realms whose mines carry ore veins, so an extractor is worth crafting there.
export const oreExtractorRecipeMap = {
  meridianOpening: buildRecipe('meridianOpening'),
  qiCondensation: buildRecipe('qiCondensation'),
  coreFormation: buildRecipe('coreFormation'),
  pillarCreation: buildRecipe('pillarCreation'),
  lifeFlourishing: buildRecipe('lifeFlourishing'),
} satisfies Partial<Record<Realm, RecipeItem>>;

export const oreExtractorRecipes: RecipeItem[] = Object.values(oreExtractorRecipeMap);
