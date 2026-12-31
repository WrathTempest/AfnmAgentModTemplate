import { Box } from '@mui/material';
import { parseTooltipLine } from './tooltipUtils';
import React, { ReactNode } from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { getCraftingMasteryTooltipString } from '../../util/getCraftingMasteryTooltipString';
import { CraftingBuff } from '../../types';
import { getCraftingVariables } from '../../util/craftingUtils';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import type { CraftingTechniqueMasteryTooltipProps } from '../../types/components';

export const CraftingTechniqueMasteryTooltip: React.FC<CraftingTechniqueMasteryTooltipProps> = ({
  mastery,
  technique,
  entity,
  recipe,
  progressState,
  alreadyCreated = new Set(),
  isAux: _isAux = false,
}) => {
  const variables = getCraftingVariables(entity, recipe, progressState);

  if (technique.mastery) {
    for (const mastery of technique.mastery) {
      if (mastery.kind === 'control' && !mastery.condition) {
        variables.control *= 1 + mastery.percentage / 100;
      } else if (mastery.kind === 'intensity' && !mastery.condition) {
        variables.intensity *= 1 + mastery.percentage / 100;
      }
    }
  }

  const buffs: ReactNode[] = [];
  const addBuff = (buff: CraftingBuff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      buffs.push(
        <CraftingBuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          entity={entity}
          recipe={recipe}
          progressState={progressState}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <TooltipLine>
            {parseTooltipLine(getCraftingMasteryTooltipString(mastery, { addBuff, variables }))}
          </TooltipLine>
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};

