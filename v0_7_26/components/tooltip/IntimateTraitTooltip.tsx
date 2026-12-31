import { Box, Typography } from '@mui/material';
import { IntimateTechniqueType, intimateTechniqueTypeToName } from '../../types/dualCultivation';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { t } from '../../util/translation';
import type { IntimateTraitTooltipProps } from '../../types/components';

export const IntimateTraitTooltip: React.FC<IntimateTraitTooltipProps> = ({ intimateTrait }) => {
  const statLines: React.ReactNode[] = [];

  if (intimateTrait.stats) {
    for (const entry of Object.entries(intimateTrait.stats)) {
      const name = entry[0];
      const val = entry[1];

      let desc = '';
      switch (entry[0]) {
        case 'satisfaction':
          desc = t('Required Satisfaction');
          break;
        case 'energy':
          desc = t('Maximum Energy');
          break;
        case 'painThreshold':
          desc = t('Pain Threshold');
          break;
      }

      if (val > 0) {
        statLines.push(
          <TooltipLine key={name}>
            {parseTooltipLine(t('{desc}: <num>+{val}</num>', { desc, val }))}{' '}
          </TooltipLine>,
        );
      } else {
        statLines.push(
          <TooltipLine key={name}>
            {parseTooltipLine(t('{desc}: <num>{val}</num>', { desc, val }))}{' '}
          </TooltipLine>,
        );
      }
    }
  }

  for (const entry of Object.entries(intimateTrait.typeMultiplier)) {
    const name = entry[0];
    const val = entry[1] ?? 0;

    if (val > 0) {
      statLines.push(
        <TooltipLine key={name}>
          {parseTooltipLine(
            t('{name} techniques give <num>{percent}%</num> more satisfaction', {
              name: t(intimateTechniqueTypeToName[name as IntimateTechniqueType]),
              percent: Math.floor(val * 100),
            }),
          )}
        </TooltipLine>,
      );
    } else {
      statLines.push(
        <TooltipLine key={name}>
          {parseTooltipLine(
            t('{name} techniques give <num>{percent}%</num> less satisfaction', {
              name: t(intimateTechniqueTypeToName[name as IntimateTechniqueType]),
              percent: Math.floor(val * -100),
            }),
          )}
        </TooltipLine>,
      );
    }
  }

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
          {t(intimateTrait.name)}
        </Typography>
        <TooltipLine
          sx={{
            mb: 2,
          }}
        >
          {parseTooltipLine(t(intimateTrait.description))}
        </TooltipLine>
        {statLines}
      </Box>
    </GameTooltipBox>
  );
};
