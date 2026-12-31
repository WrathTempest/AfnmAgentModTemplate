/**
 * Every component exposed to mods under `api.components.tooltips` / `recipes`
 * is wired here in one place. The same shape is needed by `useModReduxAPI`
 * (save-loaded path) and `LoadedModsComponent` (no-save-loaded path used by
 * mod options dialogs); rather than duplicate the 50+ imports in both, both
 * consumers spread this object's typed sub-objects into their `components`
 * block.
 *
 * The object is typed against `ModReduxAPI.components` so any component
 * removed or renamed upstream produces a single compile error here rather
 * than two consumers diverging.
 */
import React from 'react';
import type { ModReduxAPI } from '../types/mod';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import { ItemTooltipWithLocation } from '../components/tooltip/ItemTooltipWithLocation';
import { ItemHeaderComponent } from '../components/tooltip/ItemHeaderComponent';
import { BuffTooltip } from '../components/tooltip/BuffTooltip';
import { ArtefactTooltip } from '../components/tooltip/ArtefactTooltip';
import { ArtefactEnchantmentTooltip } from '../components/tooltip/ArtefactEnchantmentTooltip';
import { ArtefactTechniqueTooltip } from '../components/tooltip/ArtefactTechniqueTooltip';
import { AuctionAbilityTooltip } from '../components/tooltip/AuctionAbilityTooltip';
import { AuctionResourceTooltip } from '../components/tooltip/AuctionResourceTooltip';
import { BackgroundTooltip } from '../components/tooltip/BackgroundTooltip';
import { BlueprintTooltip } from '../components/tooltip/BlueprintTooltip';
import { CharacterTooltip } from '../components/tooltip/CharacterTooltip';
import { ClothingTooltip } from '../components/tooltip/ClothingTooltip';
import { ClothingEnchantmentTooltip } from '../components/tooltip/ClothingEnchantmentTooltip';
import { CombatConsumableTooltip } from '../components/tooltip/CombatConsumableTooltip';
import { ConcoctionTooltip } from '../components/tooltip/ConcoctionTooltip';
import { CondensationArtTooltip } from '../components/tooltip/CondensationArtTooltip';
import { CondensationArtEnchantmentTooltip } from '../components/tooltip/CondensationArtEnchantmentTooltip';
import { CraftingActionItemTooltip } from '../components/tooltip/CraftingActionItemTooltip';
import { CraftingBuffTooltip } from '../components/tooltip/CraftingBuffTooltip';
import { CraftingConditionTooltip } from '../components/tooltip/CraftingConditionTooltip';
import { CraftingEquipmentTooltip } from '../components/tooltip/CraftingEquipmentTooltip';
import { CraftingEquipmentEnchantmentTooltip } from '../components/tooltip/CraftingEquipmentEnchantmentTooltip';
import { CraftingReagentTooltip } from '../components/tooltip/CraftingReagentTooltip';
import { CraftingTechniqueTooltip } from '../components/tooltip/CraftingTechniqueTooltip';
import { CraftingTechniqueMasteryTooltip } from '../components/tooltip/CraftingTechniqueMasteryTooltip';
import { CropTooltip } from '../components/tooltip/CropTooltip';
import { DestinyTooltip } from '../components/tooltip/DestinyTooltip';
import { DeviceTooltip } from '../components/tooltip/DeviceTooltip';
import { ElixirTooltip } from '../components/tooltip/ElixirTooltip';
import { EnchantmentItemTooltip } from '../components/tooltip/EnchantmentItemTooltip';
import { FruitTooltip } from '../components/tooltip/FruitTooltip';
import { IntimateResourceTooltip } from '../components/tooltip/IntimateResourceTooltip';
import { IntimateTechniqueTooltip } from '../components/tooltip/IntimateTechniqueTooltip';
import { IntimateTraitTooltip } from '../components/tooltip/IntimateTraitTooltip';
import { LifeEssenceTooltip } from '../components/tooltip/LifeEssenceTooltip';
import { LocalMapTooltip } from '../components/tooltip/LocalMapTooltip';
import { ManualTooltip } from '../components/tooltip/ManualTooltip';
import { MountTooltip } from '../components/tooltip/MountTooltip';
import { MountEnchantmentTooltip } from '../components/tooltip/MountEnchantmentTooltip';
import { MysticalKeyTooltip } from '../components/tooltip/MysticalKeyTooltip';
import { OreExtractorTooltip } from '../components/tooltip/OreExtractorTooltip';
import { PillTooltip } from '../components/tooltip/PillTooltip';
import { PillarPatternTooltip } from '../components/tooltip/PillarPatternTooltip';
import { PillarShardTooltip } from '../components/tooltip/PillarShardTooltip';
import { QiDensityFormationTooltip } from '../components/tooltip/QiDensityFormationTooltip';
import { RecipeConditionEffectTooltip } from '../components/tooltip/RecipeConditionEffectTooltip';
import { TalismanTooltip } from '../components/tooltip/TalismanTooltip';
import { TalismanEnchantmentTooltip } from '../components/tooltip/TalismanEnchantmentTooltip';
import { TechniqueTooltip } from '../components/tooltip/TechniqueTooltip';
import { TechniqueCrystalTooltip } from '../components/tooltip/TechniqueCrystalTooltip';
import { TechniqueItemTooltip } from '../components/tooltip/TechniqueItemTooltip';
import { TechniqueMasteryTooltip } from '../components/tooltip/TechniqueMasteryTooltip';
import { TechniqueShardTooltip } from '../components/tooltip/TechniqueShardTooltip';
import ItemComponent from '../components/game/ItemComponent';
import { InventoryActions } from '../components/game/inventory/InventoryActions';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { getModCoreComponents } from './modComponentRegistry';

type ModComponents = ModReduxAPI['components'];

/**
 * The shared / inventory / recipe display components plus every tooltip
 * variant, all wired up for mod use. `ItemComponent` lives at the top level
 * (mirrors `GameTooltip` etc.) while tooltips and recipes live under their
 * own sub-objects to keep the 50+ variants out of the top-level `components`
 * map. Typed as the slice of `ModComponents` it provides, so both adding a
 * component to `ModReduxAPI.components` and changing an exposed component's
 * props fail here until this file and the declared prop types agree.
 */
export const modExposedComponents: Pick<
  ModComponents,
  'ItemComponent' | 'InventoryActions' | 'GameFlowBinding' | 'tooltips' | 'recipes'
> = {
  ItemComponent,
  InventoryActions,
  GameFlowBinding,
  tooltips: {
    ItemTooltip,
    ItemTooltipWithLocation,
    ItemHeaderComponent,
    BuffTooltip,
    ArtefactTooltip,
    ArtefactEnchantmentTooltip,
    ArtefactTechniqueTooltip,
    AuctionAbilityTooltip,
    AuctionResourceTooltip,
    BackgroundTooltip,
    BlueprintTooltip,
    CharacterTooltip,
    ClothingTooltip,
    ClothingEnchantmentTooltip,
    CombatConsumableTooltip,
    ConcoctionTooltip,
    CondensationArtTooltip,
    CondensationArtEnchantmentTooltip,
    CraftingActionItemTooltip,
    CraftingBuffTooltip,
    CraftingConditionTooltip,
    CraftingEquipmentTooltip,
    CraftingEquipmentEnchantmentTooltip,
    CraftingReagentTooltip,
    CraftingTechniqueTooltip,
    CraftingTechniqueMasteryTooltip,
    CropTooltip,
    DestinyTooltip,
    DeviceTooltip,
    ElixirTooltip,
    EnchantmentItemTooltip,
    FruitTooltip,
    IntimateResourceTooltip,
    IntimateTechniqueTooltip,
    IntimateTraitTooltip,
    LifeEssenceTooltip,
    LocalMapTooltip,
    ManualTooltip,
    MountTooltip,
    MountEnchantmentTooltip,
    MysticalKeyTooltip,
    OreExtractorTooltip,
    PillTooltip,
    PillarPatternTooltip,
    PillarShardTooltip,
    QiDensityFormationTooltip,
    RecipeConditionEffectTooltip,
    TalismanTooltip,
    TalismanEnchantmentTooltip,
    TechniqueTooltip,
    TechniqueCrystalTooltip,
    TechniqueItemTooltip,
    TechniqueMasteryTooltip,
    TechniqueShardTooltip,
  },
  recipes: {
    get RecipesComponent() {
      return getModCoreComponents().recipes.RecipesComponent;
    },
    get RecipeRow() {
      return getModCoreComponents().recipes.RecipeRow;
    },
    get RecipeDetails() {
      return getModCoreComponents().recipes.RecipeDetails;
    },
    get RecipeIngredients() {
      return getModCoreComponents().recipes.RecipeIngredients;
    },
    get RecipeCraftingBuffs() {
      return getModCoreComponents().recipes.RecipeCraftingBuffs;
    },
    get RecipeResultColumns() {
      return getModCoreComponents().recipes.RecipeResultColumns;
    },
    get RecipeCraftButtons() {
      return getModCoreComponents().recipes.RecipeCraftButtons;
    },
    get RecipePinButton() {
      return getModCoreComponents().recipes.RecipePinButton;
    },
    get RecipeFilters() {
      return getModCoreComponents().recipes.RecipeFilters;
    },
  },
};

// Force TS to keep the React import so hot-reload keeps the file as JSX-like
// under bundlers that tree-shake based on the React identifier.
void React;
