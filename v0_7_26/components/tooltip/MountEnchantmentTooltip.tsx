import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { rarityToColour } from '../../types/rarity';
import { realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { getEnchantmentDisplayName } from '../../util/getEnchantmentDisplayName';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import type { MountEnchantmentTooltipProps } from '../../types/components';

export const MountEnchantmentTooltip: React.FC<MountEnchantmentTooltipProps> = (props) => {
  const statlines: ReactNode[] = [];

  if (props.enchantment.speed) {
    statlines.push(
      <TooltipLine>
        {parseTooltipLine(
          t('Travel Speed: <num>+{value}</num>', {
            value: formatNumber(props.enchantment.speed),
          }),
        )}
      </TooltipLine>,
    );
  }

  if (props.enchantment.charisma) {
    statlines.push(
      <TooltipLine>
        {parseTooltipLine(
          t('Charisma: <num>+{value}</num>', {
            value: formatNumber(props.enchantment.charisma),
          }),
        )}
      </TooltipLine>,
    );
  }

  if (props.enchantment.masteryPoints) {
    statlines.push(
      <TooltipLine>
        {parseTooltipLine(
          t('Mastery Points: <num>+{value}</num>', {
            value: formatNumber(props.enchantment.masteryPoints),
          }),
        )}
      </TooltipLine>,
    );
  }

  if (props.enchantment.qiAbsorption) {
    statlines.push(
      <TooltipLine>
        {parseTooltipLine(
          t('Qi Absorption: <num>+{value}</num>', {
            value: formatNumber(props.enchantment.qiAbsorption),
          }),
        )}
      </TooltipLine>,
    );
  }

  const title = (
    <>
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Box
          style={{
            background: rarityToColour[props.enchantment.rarity],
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
            {realmToTier[props.enchantment.realm]}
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
          {t(getEnchantmentDisplayName(props.enchantment))}
        </Typography>
      </Box>
    </>
  );

  if (props.standalone) {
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
            {statlines}
          </Box>
        </GameTooltipBox>
      </>
    );
  } else {
    return (
      <>
        {title}
        {statlines}
      </>
    );
  }
};
