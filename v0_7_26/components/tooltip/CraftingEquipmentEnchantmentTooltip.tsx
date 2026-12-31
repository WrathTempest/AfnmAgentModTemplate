import { ReactNode } from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { Box, Typography } from '@mui/material';
import { realmToTier } from '../../types/realm';
import { rarityToColour } from '../../types/rarity';
import { getEnchantmentDisplayName } from '../../util/getEnchantmentDisplayName';
import { renderCraftingStats, renderUncommonCraftingStatTooltips } from './renderCraftingStats';
import { t } from '../../util/translation';
import type { CraftingEquipmentEnchantmentTooltipProps } from '../../types/components';

export const CraftingEquipmentEnchantmentTooltip: React.FC<
  CraftingEquipmentEnchantmentTooltipProps
> = ({ enchantment, standalone }) => {
  const statLines: ReactNode[] = [];

  renderCraftingStats(enchantment.stats, statLines);

  const title = (
    <>
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Box
          style={{
            background: rarityToColour[enchantment.rarity],
          }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            border: '1px outset black',
            alignSelf: 'center',
          }}
        >
          <Typography
            sx={{
              color: 'gold',
              textAlign: 'center',
              mb: '-3px',
              fontSize: '70%',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(realmToTier[enchantment.realm])}
          </Typography>
        </Box>
        <Typography
          sx={{
            ml: 1,
            fontSize: '150%',
            fontWeight: 600,
            alignSelf: 'center',
          }}
        >
          {t(getEnchantmentDisplayName(enchantment))}
        </Typography>
      </Box>
    </>
  );

  if (standalone) {
    const aux: ReactNode[] = [];
    renderUncommonCraftingStatTooltips(enchantment.stats, aux, new Set());
    return (
      <>
        <GameTooltipBox>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {title}
            {statLines}
          </Box>
        </GameTooltipBox>
        {aux}
      </>
    );
  } else {
    return (
      <>
        {title}
        {statLines}
      </>
    );
  }
};
