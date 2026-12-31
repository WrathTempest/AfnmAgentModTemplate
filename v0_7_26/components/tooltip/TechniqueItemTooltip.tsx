import { getNeutralTechniqueLabel } from '../../util/getNeutralTechniqueLabel';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { techniqueMap } from '../../data/techniques/techniques';
import { elementToName } from '../../types/element';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TechniqueTooltip } from './TechniqueTooltip';
import { t } from '../../util/translation';
import type { TechniqueItemTooltipProps } from '../../types/components';

export const TechniqueItemTooltip: React.FC<TechniqueItemTooltipProps> = ({ item, entity }) => {
  const childTooltip = (
    <TechniqueTooltip
      technique={techniqueMap[item.technique]}
      entity={entity}
      opponent={undefined}
      isAux
    />
  );

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <ItemHeaderComponent item={item} />
          <Box sx={{
            display: "flex"
          }}>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography sx={{
              ml: 1
            }}>
              {t('{noneType} Technique', {
                noneType:
                  item.element === 'none'
                    ? getNeutralTechniqueLabel(techniqueMap[item.technique].noneType)
                    : t(elementToName[item.element]),
              })}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {childTooltip}
    </>
  );
};
