import { Box, Typography } from '@mui/material';
import { learnRecipeOption } from '../../../../data/tutorial/tutorialIds';
import { removeItem, removeItemBatch, addRecipe } from '../../../../store/slices/inventorySlice';
import { advanceTutorial } from '../../../../store/slices/tutorialSlice';
import { getFullItem } from '../../../../util/getFullItem';
import type { ItemActionContext, ItemActionResult } from '../itemAction';
import type { InventoryActionButton } from '../../../../types/inventoryActions';
import { RecipeState } from '../../../../types/reduxState';
import { Item } from '../../../../types/item';
import { t } from '../../../../util/translation';

export const handleRecipeActions = (context: ItemActionContext): ItemActionResult => {
  const { item, inventory, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'recipe') {
    return { groups: [] };
  }

  const known = inventory.recipes.find((e: RecipeState) => e.name === item.name) !== undefined;

  const learnButton: InventoryActionButton = {
    key: 'learn',
    label: known ? t('Learn (Known)') : t('Learn 1'),
    icon: (
      <Box component="span" sx={{ fontSize: '110%' }}>
        1
      </Box>
    ),
    tooltip: t('Learn this recipe to craft the item yourself'),
    tutorialId: learnRecipeOption,
    disabled: known,
    onClick: () => {
      dispatch(advanceTutorial(learnRecipeOption));
      dispatch(removeItem(item));
      dispatch(addRecipe(item.name));
      setResult(
        <Typography
          sx={{
            fontSize: '150%',
          }}
        >
          {t('Learnt {name}', { name: item.name })}
        </Typography>,
      );
      playSfx('Learn');
      setClicked(false);
    },
  };

  const buttons: InventoryActionButton[] = [learnButton];

  const unknownRecipes = inventory.items
    .map(getFullItem)
    .filter((e: Item) => e.kind === 'recipe')
    .filter((e: Item) => !inventory.recipes.find((r: RecipeState) => r.name === e.name));
  if (unknownRecipes.length > 1) {
    buttons.push({
      key: 'learn-all',
      label: t('Learn All'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          Σ
        </Box>
      ),
      tooltip: t('Learn every unknown recipe in your ring'),
      onClick: () => {
        dispatch(removeItemBatch(unknownRecipes));
        unknownRecipes.forEach((item: Item) => {
          dispatch(addRecipe(item.name));
        });

        setResult(
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {t('Learnt {count} [[{count} | 1 : recipe | recipes]]', {
              count: unknownRecipes.length,
            })}
          </Typography>,
        );
        playSfx('Learn');
        setClicked(false);
      },
    });
  }

  return {
    groups: [
      {
        id: 'learn',
        buttons,
      },
    ],
  };
};
