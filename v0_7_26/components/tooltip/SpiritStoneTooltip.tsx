import React from 'react';
import { Typography } from '@mui/material';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { t } from '../../util/translation';
import { formatNumber } from '../../util/formatNumber';

/* ------------------------------------------------------------------------- *
 * The tooltip for a spirit-stone payout. Shared by every surface that shows
 * stones as a prize (the event reward pile, the tournament reward chips) so the
 * currency reads the same wherever it is handed over. Where a purse is shown as
 * a multiple of an entry fee rather than a raw figure (the tournament prize
 * chips), pass `entryFeeMultiple` so the tooltip names what the multiple is of.
 * ------------------------------------------------------------------------- */

export const SpiritStoneTooltip: React.FC<{ entryFeeMultiple?: number }> = ({
  entryFeeMultiple,
}) => {
  return (
    <GameTooltipBox>
      <Typography
        sx={{
          fontSize: '200%',
          fontWeight: 700,
        }}
      >
        {t('Spirit Stones')}
      </Typography>
      {entryFeeMultiple !== undefined && (
        <TooltipLine>
          {t('{mult} times the tournament entry fee.', { mult: formatNumber(entryFeeMultiple) })}
        </TooltipLine>
      )}
      <TooltipLine>
        {t(
          'Small shards of qi-enhanced crystal. Used as the main currency throughout Linghe. Beautiful to behold, but their real value is set by their use. Pulling the qi from within is the safest way to gather the qi required to progress through the realms.',
        )}
      </TooltipLine>
    </GameTooltipBox>
  );
};
