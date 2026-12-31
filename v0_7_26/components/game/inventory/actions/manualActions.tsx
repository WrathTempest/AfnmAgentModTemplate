import { Box, Typography } from '@mui/material';
import { learnManual } from '../../../../store/slices/playerSlice';
import { ItemActionContext, ItemActionResult } from '../itemAction';
import { parseTooltipLine } from '../../../tooltip/tooltipUtils';
import { t } from '../../../../util/translation';
import { ManualItem } from '../../../../types/item';

export const handleManualActions = (context: ItemActionContext): ItemActionResult => {
  const { item, knownManuals, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'manual') {
    return { groups: [] };
  }

  const manual = item as ManualItem;
  const alreadyKnown = !!knownManuals.find((e) => e.name === manual.name);

  if (alreadyKnown) {
    return { groups: [] };
  }

  return {
    groups: [
      {
        id: 'study',
        buttons: [
          {
            key: 'study',
            label: t('Study Manual'),
            tooltip: t('Study the manual to absorb its techniques'),
            onClick: () => {
              dispatch(learnManual(manual));

              setResult(
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                      mb: 1,
                      textAlign: 'center',
                    }}
                  >
                    {parseTooltipLine(
                      t('You learn the techniques of <gold>{manual}</gold>.', {
                        manual: manual.name,
                      }),
                    )}
                  </Typography>
                  <Typography
                    sx={{
                      textAlign: 'center',
                    }}
                  >
                    {t('The manual is now sealed in your mind.')}
                  </Typography>
                </Box>,
              );

              playSfx('Learn');
              setClicked(false);
            },
          },
        ],
      },
    ],
  };
};
