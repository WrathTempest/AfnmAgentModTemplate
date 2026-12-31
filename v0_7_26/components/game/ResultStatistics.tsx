import { Box, Typography } from '@mui/material';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import type { ReactNode } from 'react';
import { GameIconButton } from '../mui/GameIconButton';
import { formatNumber } from '../../util/formatNumber';
import { t } from '../../util/translation';

/** Each metric keeps its own complete ranking, with one scroll for the report. */
export function ResultStatistics({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))',
        alignItems: 'start',
        px: { xs: 1, sm: 2 },
        py: 2,
        minWidth: 0,
        flexShrink: 0,
      }}
    >
      {children}
    </Box>
  );
}

export function ResultStatisticColumn({
  title,
  total,
  onGraph,
  children,
}: {
  title: string;
  total: number;
  onGraph?: () => void;
  children: ReactNode;
}) {
  return (
    <Box
      role="group"
      aria-label={title}
      sx={{
        display: 'grid',
        gridTemplateRows: 'subgrid',
        gridRow: 'span 2',
        minWidth: 0,
        px: 1.5,
        borderLeft: 1,
        borderColor: 'divider',
        '&:first-of-type': { borderLeft: 0 },
      }}
    >
      <Box sx={{ pb: 1.5, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
          <Typography
            sx={{
              fontSize: '115%',
              fontWeight: 600,
              lineHeight: 1.25,
              flex: 1,
              minWidth: 0,
              overflowWrap: 'anywhere',
            }}
          >
            {title}
          </Typography>
          <GameIconButton
            aria-label={t('Show {stat} graph', { stat: title })}
            disabled={!onGraph}
            onClick={onGraph}
            sx={{
              width: 28,
              height: 28,
              p: 0.5,
              flexShrink: 0,
              '& .MuiSvgIcon-root': { fontSize: 18 },
            }}
          >
            <ShowChartIcon />
          </GameIconButton>
        </Box>
        <Typography sx={{ mt: 0.5, fontSize: '95%', fontVariantNumeric: 'tabular-nums' }}>
          {t('Total: {value}', { value: formatNumber(total) })}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 1.5, pb: 1 }}>
        {children}
      </Box>
    </Box>
  );
}

export function ResultStatisticEntry({
  name,
  icon,
  value,
  total,
  colour,
  onClick,
  ariaLabel,
}: {
  name: ReactNode;
  icon: ReactNode;
  value: number;
  total: number;
  colour: string;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const percentage = total > 0 ? (value / total) * 100 : 0;
  return (
    <Box
      component={onClick ? 'button' : 'div'}
      onClick={onClick}
      aria-label={ariaLabel}
      sx={{
        display: 'grid',
        gridTemplateColumns: '28px minmax(0, 1fr)',
        columnGap: 0.75,
        rowGap: 0.25,
        alignItems: 'center',
        width: '100%',
        minWidth: 0,
        p: 0,
        border: 0,
        background: 'none',
        color: 'inherit',
        font: 'inherit',
        textAlign: 'left',
        cursor: onClick ? 'pointer' : undefined,
        '&:hover': onClick ? { bgcolor: 'action.hover' } : undefined,
        '&:focus-visible': { outline: '1px solid', outlineColor: 'primary.main', outlineOffset: 3 },
      }}
    >
      <Box sx={{ gridRow: '1 / 3', display: 'flex', alignItems: 'center' }}>{icon}</Box>
      <Typography sx={{ fontSize: '80%', lineHeight: 1.25, minWidth: 0, overflowWrap: 'anywhere' }}>
        {name}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
        <Box
          sx={{
            height: 7,
            flex: 1,
            minWidth: 0,
            bgcolor: 'action.hover',
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ height: '100%', width: `${percentage}%`, bgcolor: colour }} />
        </Box>
        <Typography
          sx={{
            fontSize: '85%',
            lineHeight: 1.2,
            flexShrink: 0,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatNumber(value)}
        </Typography>
      </Box>
    </Box>
  );
}
