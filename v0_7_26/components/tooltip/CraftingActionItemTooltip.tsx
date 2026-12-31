import { Box, Typography } from '@mui/material';
import React from 'react';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { CraftingTechniqueTooltip } from './CraftingTechniqueTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { defaultProgressState, defaultRecipeStats } from './defaultCraftingState';
import { craftingTechniqueTypeToName } from '../../types/crafting';
import { t } from '../../util/translation';
import type { CraftingActionItemTooltipProps } from '../../types/components';

export const CraftingActionItemTooltip: React.FC<CraftingActionItemTooltipProps> = ({
  item,
  entity,
}) => {
  const technique = craftingTechniqueMap[item.technique];
  const childTooltip = (
    <CraftingTechniqueTooltip
      technique={technique}
      entity={entity}
      recipe={defaultRecipeStats}
      progressState={defaultProgressState}
      isAux
    />
  );

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <ItemHeaderComponent item={item} />
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('{type} Action', {
                type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
              })}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {childTooltip}
    </>
  );
};
