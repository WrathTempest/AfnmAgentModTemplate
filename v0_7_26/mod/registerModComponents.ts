import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import { RecipesComponent } from '../components/game/RecipesComponent';
import RecipeRow from '../components/game/recipes/RecipeRow';
import RecipeDetails from '../components/game/recipes/RecipeDetails';
import RecipeIngredients from '../components/game/recipes/RecipeIngredients';
import RecipeCraftingBuffs from '../components/game/recipes/RecipeCraftingBuffs';
import RecipeResultColumns from '../components/game/recipes/RecipeResultColumns';
import RecipeCraftButtons from '../components/game/recipes/RecipeCraftButtons';
import RecipePinButton from '../components/game/recipes/RecipePinButton';
import RecipeFilters from '../components/game/recipes/RecipeFilters';
import { registerModCoreComponents } from './modComponentRegistry';
import { useItemActions } from '../components/game/inventory/useItemActions';
import { useInventoryFilters } from '../components/game/inventory/useInventoryFilters';
import { VirtualInventoryGrid } from '../components/game/inventory/VirtualInventoryGrid';

/**
 * Side-effect module: registers the core mod-API components into the registry
 * so `useModReduxAPI` can expose them without statically importing them (which
 * would form an import cycle). Imported once at the app root (`Game.tsx`),
 * which runs before any `GameDialog`/`ModUISlot` is rendered.
 */
registerModCoreComponents({
  GameDialog,
  PlayerComponent,
  useItemActions,
  useInventoryFilters,
  VirtualInventoryGrid,
  recipes: {
    RecipesComponent,
    RecipeRow,
    RecipeDetails,
    RecipeIngredients,
    RecipeCraftingBuffs,
    RecipeResultColumns,
    RecipeCraftButtons,
    RecipePinButton,
    RecipeFilters,
  },
});
