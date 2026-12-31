import { Box, Typography } from '@mui/material';
import { TooltipLine } from './TooltipLine';
import { GameTooltipBox } from './GameTooltipBox';
import { parseTooltipLine } from './tooltipUtils';
import { craftingConditionToName } from '../../types/crafting';
import { t } from '../../util/translation';
import type { CraftingConditionTooltipProps } from '../../types/components';

export const CraftingConditionTooltip: React.FC<CraftingConditionTooltipProps> = ({
  condition,
  conditionType,
}) => {
  return (
    <GameTooltipBox>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          sx={{
            fontSize: '200%',
            fontWeight: 600,
          }}
        >
          {t('{conditionType_name} - {craftingConditionToName_condition}', {
            conditionType_name: t(conditionType.displayName ?? conditionType.name),
            craftingConditionToName_condition: t(
              craftingConditionToName[condition],
              {},
              'craftingCondition',
            ),
          })}
        </Typography>
        <TooltipLine>
          {parseTooltipLine(t(conditionType.conditionEffects[condition].tooltip))}
        </TooltipLine>
      </Box>
    </GameTooltipBox>
  );
};
