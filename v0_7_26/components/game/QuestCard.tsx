import React, { ReactNode, MouseEvent } from 'react';
import { alpha, Box, Typography, useTheme } from '@mui/material';
import type { Quest } from '../../types/quest';
import { QuestCardArtwork } from './QuestCardArtwork';
import hangingNotice from '../../assets/ui/questBoard/hanging-notice.png';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';

const TEXT_SHADOW = '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000';

interface QuestCardProps {
  title: string;
  rewards: ReactNode;
  quest?: Quest;
  artworkImage?: string;
  onClick?: () => void;
  /** Takes precedence over onClick and preserves modifier keys for quick acceptance. */
  onClickWithEvent?: (event: MouseEvent<HTMLDivElement>) => void;
  onMouseEnter?: () => void;
  accepted?: boolean;
  statusText?: string;
  statusColor?: string;
  children?: ReactNode;
  showGlowBorder?: boolean;
  extraContent?: ReactNode;
}

export const QuestCard: React.FC<QuestCardProps> = ({
  title,
  rewards,
  quest,
  artworkImage,
  onClick,
  onClickWithEvent,
  onMouseEnter,
  accepted = false,
  statusText,
  statusColor,
  children,
  showGlowBorder = false,
  extraContent,
}) => {
  const theme = useTheme();
  const separatorIndex = title.indexOf(':');
  const type = separatorIndex >= 0 ? title.slice(0, separatorIndex).trim() : undefined;
  const subject = separatorIndex >= 0 ? title.slice(separatorIndex + 1).trim() : title;
  const ink = theme.palette.text.primary;
  const statusAccent = statusColor ?? theme.palette.secondary.main;
  const statusInk = showGlowBorder ? (theme.palette.mode === 'dark' ? '#dfedc8' : '#34482b') : ink;
  const interactive = Boolean(onClick || onClickWithEvent);
  const handleClick = onClickWithEvent
    ? (event: MouseEvent<HTMLDivElement>) => onClickWithEvent(event)
    : () => onClick?.();

  return (
    <Box sx={{ width: 'var(--quest-card-width, 300px)', maxWidth: '100%', minWidth: 0 }}>
      <GameFlowBinding flow={() => !onClick ? undefined : defineGameFlow(z.object({}).strict(), {
        name: `inspect_quest_${quest?.name ?? title}`, description: 'Open this mission or request to inspect requirements and available accept, complete or abandon actions.', priority: 0,
        state: { title, accepted, status: statusText, completable: showGlowBorder }, options: [],
        plan: () => ({ summary: { quest: quest?.name ?? title }, commit: onClick }),
      })} />
      <Box
        data-controller-quest
        data-accepted={accepted || undefined}
        data-completable={showGlowBorder || undefined}
        onClick={handleClick}
        onMouseEnter={onMouseEnter}
        onKeyDown={(event) => {
          if (
            interactive &&
            event.target === event.currentTarget &&
            (event.key === 'Enter' || event.key === ' ')
          ) {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={title}
        sx={{
          cursor: interactive ? 'pointer' : 'default',
          '--commission-height': 'max(288px, 16.5em)',
          position: 'relative',
          width: '100%',
          maxWidth: '100%',
          height: 'var(--commission-height)',
          color: ink,
          textShadow: TEXT_SHADOW,
          '& .MuiTypography-root': { textShadow: 'inherit' },
          filter: 'drop-shadow(0 3px 2px #10080355)',
          outline: 'none',
          '&[role="button"]:hover > img:first-of-type, &:focus-visible > img:first-of-type, html[data-controller-active="true"] &[data-controller-focus="true"] > img:first-of-type':
            {
              filter: `${
                theme.palette.mode === 'dark'
                  ? 'brightness(0.42) saturate(0.55)'
                  : 'brightness(0.98) saturate(0.75)'
              } drop-shadow(0 0 3px ${alpha(theme.palette.secondary.main, 0.65)})`,
            },
        }}
      >
        <Box
          component="img"
          src={hangingNotice}
          alt=""
          aria-hidden="true"
          draggable={false}
          sx={{
            position: 'absolute',
            inset: '0 8px',
            width: 'calc(100% - 16px)',
            height: '100%',
            filter:
              theme.palette.mode === 'dark'
                ? 'brightness(0.32) saturate(0.55)'
                : 'brightness(0.85) saturate(0.75)',
            pointerEvents: 'none',
            transition: 'filter 120ms ease',
          }}
        />
        <QuestCardArtwork quest={quest} artworkImage={artworkImage} />
        <Box
          sx={{
            position: 'relative',
            display: 'grid',
            gridTemplateRows: '2em minmax(0, 1fr) 4.9em',
            height: '100%',
            boxSizing: 'border-box',
            padding:
              'calc(var(--commission-height) * 0.15) max(28px, 12%) calc(var(--commission-height) * 0.04)',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          {type && (
            <Typography
              sx={{ gridRow: 1, alignSelf: 'start', color: ink, overflowWrap: 'anywhere' }}
            >
              {type}
            </Typography>
          )}
          <Typography
            sx={{
              gridRow: 2,
              minHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: ink,
              fontSize: '170%',
              fontWeight: 700,
              lineHeight: 1.3,
              overflowWrap: 'anywhere',
            }}
          >
            {subject}
          </Typography>
          <Box
            sx={{
              gridRow: 3,
              display: 'grid',
              gridTemplateRows: 'minmax(0, 1fr) 2em',
              minHeight: 0,
              paddingTop: '4px',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
                alignSelf: 'start',
                borderTop: `1px solid ${alpha(ink, 0.3)}`,
                paddingTop: '5px',
                '&& .MuiTypography-root': {
                  color: ink,
                  fontSize: '1em',
                  textShadow: 'inherit',
                },
                '& > div > div, & > div': { marginTop: 0 },
                '&:has(> :nth-child(2))': {
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  columnGap: '8px',
                },
              }}
            >
              {rewards}
            </Box>
            {children}
            <Box
              sx={{ minHeight: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
              {statusText && (
                <Typography
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    width: 'fit-content',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    padding: '3px 12px',
                    border: `1px solid ${alpha(statusInk, 0.75)}`,
                    borderRadius: '2px',
                    background: `linear-gradient(180deg, ${alpha(statusAccent, 0.32)}, ${alpha(statusAccent, 0.16)}), ${theme.palette.background.paper}`,
                    boxShadow: `inset 0 0 0 2px ${alpha(statusInk, 0.12)}, 0 2px 3px #10080366`,
                    color: statusInk,
                    textShadow: 'none',
                    fontSize: '0.85em',
                    fontWeight: 700,
                    lineHeight: 1.35,
                    overflowWrap: 'anywhere',
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      width: '6px',
                      height: '6px',
                      flexShrink: 0,
                      transform: 'rotate(45deg)',
                      border: '1px solid currentColor',
                      bgcolor: showGlowBorder ? 'currentColor' : 'transparent',
                    }}
                  />
                  {statusText}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>
        {extraContent && (
          <Box sx={{ position: 'absolute', zIndex: 1, top: '28px', right: '18px' }}>
            {extraContent}
          </Box>
        )}
      </Box>
    </Box>
  );
};
