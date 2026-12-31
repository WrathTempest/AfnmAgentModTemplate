import type { FC } from 'react';
import { Box, Typography } from '@mui/material';
import type { BreakthroughState } from '../../types/breakthrough';
import type { PhysicalStatistic } from '../../types/stat';
import type { PlayerEntity } from '../../types/entity';
import { physicalStatToDescription } from '../../types/stat';
import { physicalStatToIcon } from './physicalStatIcons';
import { PhysicalStatTooltip } from './PhysicalStatTooltip';
import { GameButton } from '../mui/GameButton';
import { ResponsiveTypography } from '../mui/ResponsiveTypography';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { t } from '../../util/translation';

interface PhysicalStatPickerButtonProps {
  stat: PhysicalStatistic;
  statName: string;
  currentValue: number;
  bonus?: number;
  selected?: boolean;
  isForged?: boolean;
  disabled?: boolean;
  breakthrough: BreakthroughState;
  player: PlayerEntity;
  onClick: () => void;
}

export const PhysicalStatPickerButton: FC<PhysicalStatPickerButtonProps> = ({
  stat,
  statName,
  currentValue,
  bonus,
  selected = false,
  isForged = false,
  disabled = false,
  breakthrough,
  player,
  onClick,
}) => {
  const StatIcon = physicalStatToIcon[stat];

  return (
    <GameTooltip
      provider={() => (
        <>
          <GameTooltipBox>
            <TooltipLine>{parseTooltipLine(t(physicalStatToDescription[stat]))}</TooltipLine>
          </GameTooltipBox>
          <PhysicalStatTooltip stat={stat} breakthrough={breakthrough} player={player} />
        </>
      )}
    >
      <GameButton
        aria-label={`${statName} ${currentValue}${bonus === undefined ? '' : ` +${bonus}`}`}
        selected={selected}
        disabled={disabled}
        onClick={onClick}
        sx={{
          width: '100%',
          minHeight: 64,
          justifyContent: 'flex-start',
          textTransform: 'none',
          background: 'var(--creation-material), linear-gradient(135deg, #262526, #111619 65%)',
          border: '1px solid #6e6048',
          boxShadow: 'inset 0 1px 0 #c5ae6810, 0 3px 7px #070b0720',
          '&:hover': {
            background: 'var(--creation-material), linear-gradient(135deg, #403720, #1b211f 65%)',
            borderColor: '#edcf6d',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', minWidth: 0 }}>
          <StatIcon
            aria-hidden="true"
            sx={{
              fontSize: 32,
              flexShrink: 0,
              color: '#e0ba57',
              mr: 1,
              filter: 'drop-shadow(0 0 3px rgba(224, 186, 87, 0.25))',
            }}
          />
          <Box sx={{ flex: 1, minWidth: 0, mr: 1 }}>
            <ResponsiveTypography
              fontSize="115%"
              noWrap
              sizeToContent
              sx={{ textAlign: 'left', color: isForged ? 'gold' : 'inherit' }}
            >
              {statName}
            </ResponsiveTypography>
          </Box>
          <Typography
            sx={{
              fontSize: '115%',
              fontVariantNumeric: 'tabular-nums',
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            {currentValue}
            {bonus !== undefined && (
              <Box component="span" sx={{ color: '#f0cd70', ml: 0.75 }}>
                +{bonus}
              </Box>
            )}
          </Typography>
          <Box sx={{ ml: 1 }} />
        </Box>
      </GameButton>
    </GameTooltip>
  );
};
