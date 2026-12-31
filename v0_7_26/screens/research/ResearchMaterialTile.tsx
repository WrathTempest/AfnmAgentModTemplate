import { Box, Typography } from '@mui/material';
import React, { useRef } from 'react';
import { useDrag } from 'react-dnd';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { researchDaysForName } from '../../data/research/researchConfig';
import { t } from '../../util/translation';
import { Item, RecipeItem } from '../../types/item';
import { RESEARCH_GOLD, RESEARCH_MATERIAL_DRAG_TYPE } from './researchTheme';
import { useVaultDragging } from './useVaultDragging';

const MAX_VISIBLE_RECIPE_PIPS = 4;

interface ResearchMaterialTileProps {
  item: Item;
  recipes: RecipeItem[];
  onLoad: () => void;
}

export const ResearchMaterialTile: React.FC<ResearchMaterialTileProps> = ({
  item,
  recipes,
  onLoad,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useVaultDragging();

  const [{ isDragging }, drag] = useDrag(
    {
      type: RESEARCH_MATERIAL_DRAG_TYPE,
      item: () => ({
        material: item.name,
        recipes: recipes.map((r) => r.name),
      }),
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    },
    [item.name, recipes],
  );
  drag(ref);

  const days = recipes.reduce((sum, recipe) => sum + researchDaysForName(recipe.name), 0);
  const visibleRecipes = recipes.slice(0, MAX_VISIBLE_RECIPE_PIPS);
  const additionalRecipeCount = recipes.length - visibleRecipes.length;

  return (
    <Box
      ref={ref}
      sx={{ cursor: 'grab' }}
      style={{
        opacity: isDragging ? 0.35 : 1,
      }}
    >
      <GameTooltip
        disabled={dragging}
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '150%',
              }}
            >
              {t(item.displayName ?? item.name)}
            </Typography>
            <TooltipLine>
              {parseTooltipLine(
                t(
                  '<num>{count}</num> [[{count} | 1 : recipe | recipes]] over <num>{days}</num> research days',
                  {
                    count: recipes.length,
                    days,
                  },
                ),
              )}
            </TooltipLine>
            <TooltipLine>
              {t('The vault holds the material and returns it once the last recipe is uncovered')}
            </TooltipLine>
            <TooltipLine>{t('Drag onto the timeline, or click to add it to the end')}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        <Box
          sx={{
            position: 'relative',
          }}
        >
          <ItemComponent item={item} equipped={false} onClick={onLoad} />
          {/* Cap individual pips so larger recipe sets stay inside the tile. */}
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: '6px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '2px',
              pointerEvents: 'none',
            }}
          >
            {visibleRecipes.map((recipe) => (
              <Box
                key={recipe.name}
                style={{
                  border: `1px solid ${RESEARCH_GOLD}`,
                }}
                sx={{
                  width: '7px',
                  height: '7px',
                  transform: 'rotate(45deg)',
                  background: 'radial-gradient(circle, #ffe18a 0%, #c8920a 70%, #5a3a00 100%)',
                  boxShadow: '0 0 4px rgba(0, 0, 0, 0.9)',
                }}
              />
            ))}
            {additionalRecipeCount > 0 && (
              <Typography
                sx={{
                  px: '2px',
                  border: `1px solid ${RESEARCH_GOLD}`,
                  borderRadius: '4px',
                  background: 'rgba(0, 0, 0, 0.85)',
                  color: '#ffe18a',
                  fontSize: '10px',
                  fontWeight: 700,
                  lineHeight: '10px',
                  whiteSpace: 'nowrap',
                  textShadow: '0 1px 2px #000',
                }}
              >
                +{additionalRecipeCount}
              </Typography>
            )}
          </Box>
        </Box>
      </GameTooltip>
    </Box>
  );
};
