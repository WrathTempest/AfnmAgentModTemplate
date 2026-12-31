import { CallMade } from '@mui/icons-material';
import { Box, Typography, useTheme } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { RecipeItem } from '../../../types/item';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import ItemComponent from '../ItemComponent';
import { GameIconButton } from '../../mui/GameIconButton';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { t } from '../../../util/translation';
import { countIngredientAcrossVariantsDetailed } from '../../../util/ingredientVariants';
import { findProducingRecipe } from '../../../util/recipeProducingRecipe';
import type { RecipeIngredientsProps } from '../../../types/components';

const RecipeIngredients: React.FC<RecipeIngredientsProps> = ({
  selected,
  setSelected,
  virtuosoRef,
  groupedRecipes,
  recipesForLookup,
  onJumpToOutsideFilter,
  breadcrumb,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const theme = useTheme();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  // Build the exclusion set once per render so each ingredient link skips both
  // the recipe currently being viewed and every ancestor we drilled into to
  // reach it (issue #10298).
  const excludedRecipeNames = React.useMemo(
    () => new Set<string>([selected.name, ...breadcrumb.map((r) => r.name)]),
    [selected.name, breadcrumb],
  );

  const getTotalItemCount = (itemName: string) =>
    countIngredientAcrossVariantsDetailed(inventory, itemName);

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 1,
      }}
    >
      {selected.ingredients.map((e) => {
        const itemCounts = getTotalItemCount(e.item.name);
        const producingRecipe = findProducingRecipe(
          recipesForLookup,
          e.item.name,
          excludedRecipeNames,
          inventory,
        );
        return (
          <Box
            key={e.item.name}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
              flex: '0 1 110px',
              minWidth: 0,
              pt: 1,
            }}
          >
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={e.item}
                  equipped={undefined}
                  entity={getPlayerCombatEntity()}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                />
              )}
            >
              <Box>
                <ItemComponent
                  item={{ ...e.item, stacks: e.quantity }}
                  equipped={false}
                  showIfZero
                />
              </Box>
            </GameTooltip>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                width: '100%',
              }}
            >
              <Typography
                style={{
                  color:
                    itemCounts.totalCount < e.quantity
                      ? theme.palette.mode === 'dark'
                        ? '#ff6b6b'
                        : 'darkred'
                      : theme.palette.mode === 'dark'
                        ? '#51cf66'
                        : 'darkgreen',
                }}
                sx={{
                  fontSize: '110%',
                  textAlign: 'center',
                  overflowWrap: 'anywhere',
                }}
              >
                {t('{itemCounts_inventoryCount} held {conditional_value}', {
                  itemCounts_inventoryCount: itemCounts.inventoryCount,
                  conditional_value:
                    itemCounts.storageCount > 0
                      ? t(' (+{count} in storage)', { count: itemCounts.storageCount })
                      : '',
                })}
              </Typography>
            </Box>
            {producingRecipe && (
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {t('Jump to {producingRecipe_name} recipe', {
                        producingRecipe_name: producingRecipe.name,
                      })}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <GameIconButton
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: 24,
                    height: 24,
                    minWidth: 24,
                  }}
                  onClick={() => {
                    setSelected(producingRecipe, true);
                    const index = groupedRecipes.items.findIndex(
                      (r: RecipeItem) => r.name === producingRecipe.name,
                    );
                    if (index >= 0 && virtuosoRef.current) {
                      virtuosoRef.current.scrollToIndex({
                        index,
                        align: 'center',
                        behavior: 'smooth',
                      });
                    } else {
                      onJumpToOutsideFilter?.(producingRecipe);
                    }
                    playSfx('Learn');
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  <CallMade sx={{ width: '16px', height: '16px' }} />
                </GameIconButton>
              </GameTooltip>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default RecipeIngredients;
