import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { z } from 'zod';
import { forwardRef, type HTMLAttributes } from 'react';
import { Box, Typography } from '@mui/material';
import { Sell } from '@mui/icons-material';
import type { ManualItem } from '../../types/item';
import { ManualArtwork } from './ManualArtwork';
import { formatNumber } from '../../util/formatNumber';
import { t } from '../../util/translation';
import { ResponsiveTypography } from '../mui/ResponsiveTypography';

interface ManualCoverCardProps extends HTMLAttributes<HTMLDivElement> {
  name: string;
  manual: ManualItem;
  cost: number;
  discount: number;
  acquired: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
}

export const ManualCoverCard = forwardRef<HTMLDivElement, ManualCoverCardProps>(
  function ManualCoverCard(
    { name, manual, cost, discount, acquired, onClick, onMouseEnter, ...rest },
    ref,
  ) {
    return (
      <Box
        {...rest}
        ref={ref}
        role="button"
        tabIndex={rest.tabIndex ?? 0}
        aria-label={`${name}, ${acquired ? t('Acquired') : `${formatNumber(cost)} ${t('Sect Favour')}`}`}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onKeyDown={(event) => {
          if (
            event.target === event.currentTarget &&
            (event.key === 'Enter' || event.key === ' ')
          ) {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
        sx={{
          minWidth: 0,
          cursor: 'pointer',
          outline: 'none',
          '&:hover .manual-cover, &:focus-visible .manual-cover, html[data-controller-active="true"] &[data-controller-focus="true"] .manual-cover':
            {
              filter: 'drop-shadow(0 0 2px #ffdc73) drop-shadow(0 0 5px #d9a735)',
            },
        }}
      >
        <GameFlowBinding flow={() => defineGameFlow(z.object({}).strict(), {
          name: 'inspect_manual_' + manual.name,
          description: 'Open the manual preview with its normal purchase or study controls.',
          priority: 0,
          state: { name, cost, discount, acquired },
          options: manual.style.stances.map((stance, index) => ({ id: index, ...stance })),
          plan: () => ({ summary: { manual: manual.name }, commit: onClick }),
        })} />
        <Box
          className="manual-cover"
          sx={{
            position: 'relative',
            aspectRatio: '4 / 5',
            isolation: 'isolate',
            filter: 'drop-shadow(0 3px 2px #0008)',
            transition: 'filter 120ms ease',
          }}
        >
          <ManualArtwork manual={manual} catalogue />
          <Box sx={{ position: 'absolute', inset: '63% 9% 6% 16%' }}>
            <ResponsiveTypography
              fontSize="175%"
              multiline
              sx={{
                color: '#f6dfa0',
                fontFamily: 'fancyFont',
                textAlign: 'center',
                lineHeight: 1.15,
                fontWeight: 600,
                overflowWrap: 'anywhere',
                textShadow: '0 1px 2px #160c06, 0 0 3px #160c06',
              }}
            >
              {name}
            </ResponsiveTypography>
          </Box>
          {!acquired && discount > 0 && (
            <Typography
              component="span"
              aria-label={t('Discounted')}
              sx={{
                position: 'absolute',
                top: '2%',
                right: '6%',
                px: 0.7,
                pt: 0.25,
                pb: 0.75,
                color: '#30200b',
                background: 'linear-gradient(110deg, #b48a3e, #f1d786 45%, #d0ab56)',
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 87%, 0 100%)',
                fontSize: '95%',
                fontWeight: 700,
                lineHeight: 1.2,
              }}
            >
              {`-${discount}%`}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            position: 'relative',
            mt: '-1em',
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              minWidth: '68%',
              maxWidth: '95%',
              minHeight: '2.2em',
              px: 1.5,
              py: 0.25,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 0.5,
              border: '2px solid',
              borderColor: acquired ? '#92a66c' : '#b99346',
              borderRadius: '5px',
              background: acquired
                ? 'linear-gradient(#3c5030, #24301d)'
                : 'linear-gradient(#49351e, #241a10)',
              color: acquired ? '#d8e5ba' : '#f1d579',
              boxShadow: 'inset 0 0 0 2px #ffffff12, 0 3px 5px #0009',
            }}
          >
            {!acquired && <Sell sx={{ fontSize: '1.3em', color: 'gold' }} />}
            <Typography
              sx={{
                fontSize: '135%',
                fontWeight: 600,
                textAlign: 'center',
                overflowWrap: 'anywhere',
              }}
            >
              {acquired ? t('Acquired') : formatNumber(cost)}
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  },
);
