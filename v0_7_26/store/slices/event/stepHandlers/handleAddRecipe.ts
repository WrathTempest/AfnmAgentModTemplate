import { RootState } from '../../..';
import { itemMap } from '../../../../data/items/items';
import { AddRecipeStep } from '../../../../types';
import { t } from '../../../../util/translation';

export const handleAddRecipe = (state: RootState, nextEvent: AddRecipeStep) => {
  const newRecipe = nextEvent.recipe;
  const existing = state.inventory.recipes.find((e) => e.name === newRecipe);
  if (existing) {
    return true;
  } else {
    state.inventory.recipes = [
      ...state.inventory.recipes,
      {
        name: newRecipe,
        basicCount: 0,
        perfectCount: 0,
        sublimeCount: 0,
        basicDone: false,
        perfectDone: false,
        sublimeDone: false,
      },
    ];
    state.gameEvent.textHistory.push({
      text: t('You learned <gold>{recipe}</gold>.', {
        recipe:
          itemMap[nextEvent.recipe]?.displayName ??
          itemMap[nextEvent.recipe]?.name ??
          nextEvent.recipe,
      }),
      recipe: nextEvent.recipe,
      items: [{ name: nextEvent.recipe }],
      sfx: 'Learn',
    });
    return false;
  }
};
