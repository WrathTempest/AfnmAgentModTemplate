import { Add, Remove } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { type ReactNode } from 'react';
import {
  physicalStatistics,
  physicalStatToDescription,
  type PhysicalStatistic,
} from '../../types/stat';
import { GameButton } from '../mui/GameButton';
import { GameIconButton } from '../mui/GameIconButton';
import { ResponsiveTypography } from '../mui/ResponsiveTypography';
import { GameTooltip } from '../tooltip/GameTooltip';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';
import { physicalStatToIcon } from './physicalStatIcons';
import { t } from '../../util/translation';

interface StatPickerRow {
  name: string;
  value: number;
  minimum: number;
  canIncrease: boolean;
  hint: string;
  highlighted?: boolean;
  tooltip?: ReactNode;
  input?: ReactNode;
}

interface PhysicalStatPickerProps {
  points: number;
  budget: number;
  resetDisabled: boolean;
  onReset: () => void;
  onAdjust: (stat: PhysicalStatistic, change: -1 | 1) => void;
  getRow: (stat: PhysicalStatistic) => StatPickerRow;
  headerAction?: ReactNode;
}

export const PhysicalStatPicker = ({
  points,
  budget,
  resetDisabled,
  onReset,
  onAdjust,
  getRow,
  headerAction,
}: PhysicalStatPickerProps) => {
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2,
          padding: '6px 14px',
          border: '1px solid #796346',
          borderRadius: '4px',
          background: 'var(--creation-material), linear-gradient(110deg, #322c20, #171b1d)',

          '& button': {
            minHeight: '36px',
            paddingBlock: '2px',
            background: 'none',
            border: '1px solid #796346',
            boxShadow: 'none',
            color: 'var(--creation-gold)',
            fontSize: '1em',
          },
        }}
      >
        <Box
          aria-live="polite"
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            flexGrow: 1,
            gap: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: '200%',
              color: 'var(--creation-gold)',
            }}
          >
            {points}
          </Typography>
          <Typography
            sx={{
              color: 'var(--creation-muted)',
            }}
          >
            {t('of {total} points remaining', { total: budget })}
          </Typography>
        </Box>
        {headerAction}
        <GameButton onClick={onReset} disabled={resetDisabled} sx={{ py: 0.5, px: 2 }}>
          {t('Reset')}
        </GameButton>
      </Box>
      <Box
        sx={{
          flexGrow: 1,
        }}
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          '@container (max-width: 680px)': { gridTemplateColumns: '1fr' },
          gap: 2,
        }}
      >
        {physicalStatistics.map((stat) => {
          const StatIcon = physicalStatToIcon[stat];
          const { name, value, minimum, canIncrease, hint, highlighted, tooltip, input } =
            getRow(stat);
          return (
            <Box
              key={stat}
              sx={{
                borderRadius: 1,
                display: 'flex',
                flexDirection: 'column',
                background:
                  'var(--creation-material), linear-gradient(135deg, #262526, #111619 65%)',
                border: highlighted ? '1px solid #d4af37' : '1px solid #6e6048',
                padding: '12px',
                gap: '8px',
                boxShadow: 'inset 0 1px 0 #c5ae6810, 0 3px 7px #070b0720',
                '& output': {
                  color: '#ffe7a2',
                  fontVariantNumeric: 'tabular-nums',
                  textShadow: '0 1px 8px #d4a33122',
                },
                '& .MuiIconButton-root:not(.Mui-disabled)': {
                  background: 'linear-gradient(#403720, #25271c)',
                  border: '1px solid #a78b47',
                  boxShadow: 'inset 0 1px #d8c17b33',
                },
                '& .MuiIconButton-root:not(.Mui-disabled):hover': {
                  background: 'linear-gradient(#6e5524, #42391e)',
                  borderColor: '#edcf6d',
                  color: '#ffe9a2',
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                }}
              >
                <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>
                  <GameTooltip
                    provider={() => (
                      <>
                        <GameTooltipBox>
                          <TooltipLine>
                            {parseTooltipLine(t(physicalStatToDescription[stat]))}
                          </TooltipLine>
                        </GameTooltipBox>
                        {tooltip}
                      </>
                    )}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        width: '100%',
                        minWidth: 0,
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <StatIcon
                        aria-hidden="true"
                        sx={{
                          fontSize: 32,
                          color: highlighted ? 'gold' : 'var(--creation-gold)',
                          flexShrink: 0,
                        }}
                      />
                      <Box
                        sx={{
                          position: 'relative',
                          flex: 1,
                          minWidth: 0,
                          height: 32,
                        }}
                      >
                        <ResponsiveTypography
                          component="span"
                          fontSize="125%"
                          noWrap
                          sx={{
                            fontWeight: 400,
                            color: highlighted ? 'gold' : 'inherit',
                          }}
                        >
                          {name}
                        </ResponsiveTypography>
                      </Box>
                    </Box>
                  </GameTooltip>
                  <Typography
                    sx={{
                      fontSize: '80%',
                      textAlign: 'left',
                      color: 'var(--creation-muted)',
                    }}
                  >
                    {hint}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flexShrink: 0,
                  }}
                >
                  <GameIconButton
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '4px',
                      border: '1px solid #796346',
                      background: 'rgba(0,0,0,0.25)',
                      boxShadow: 'none',
                      color: '#d4af37',
                      '&::before, &::after': { display: 'none' },
                      '&:hover': {
                        background: 'rgba(166,126,65,0.2)',
                        borderColor: '#d4af37',
                        boxShadow: 'none',
                      },
                    }}
                    aria-label={t('Decrease {stat}', {
                      stat: name,
                    })}
                    disabled={value <= minimum}
                    onClick={() => onAdjust(stat, -1)}
                  >
                    <Remove />
                  </GameIconButton>
                  {input ?? (
                    <Typography
                      component="output"
                      aria-label={name}
                      sx={{
                        fontSize: '180%',
                        textAlign: 'center',
                        minWidth: '2ch',
                      }}
                    >
                      {value}
                    </Typography>
                  )}
                  <GameIconButton
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '4px',
                      border: '1px solid #796346',
                      background: 'rgba(0,0,0,0.25)',
                      boxShadow: 'none',
                      color: '#d4af37',
                      '&::before, &::after': { display: 'none' },
                      '&:hover': {
                        background: 'rgba(166,126,65,0.2)',
                        borderColor: '#d4af37',
                        boxShadow: 'none',
                      },
                    }}
                    aria-label={t('Increase {stat}', {
                      stat: name,
                    })}
                    disabled={!canIncrease}
                    onClick={() => onAdjust(stat, 1)}
                  >
                    <Add />
                  </GameIconButton>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
        }}
      />
    </>
  );
};
