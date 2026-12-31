import { cssVariableStyle } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { itemMap } from '../../data/items/items';
import { t } from '../../util/translation';

interface PendingEssenceBubbleProps {
  essenceItemName: string;
  wobbleOffset: number;
  onClick?: () => void;
  collecting?: boolean;
  collectDelayMs?: number;
}

export const PendingEssenceBubble: React.FC<PendingEssenceBubbleProps> = ({
  essenceItemName,
  wobbleOffset,
  onClick,
  collecting,
  collectDelayMs = 0,
}) => {
  const playSfx = usePlaySfx();
  const item = itemMap[essenceItemName];
  const icon = item?.icon;
  const delay = (wobbleOffset % 6) * 0.35;

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: "120%",
              fontFamily: "fancyFont"
            }}>
            {t(essenceItemName)}
          </Typography>
          <Typography sx={{
            fontSize: "100%"
          }}>{t('Click to collect into your inventory.')}</Typography>
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        onClick={onClick}
        onMouseEnter={onClick ? () => playSfx('Hover') : undefined}
        data-hover-enabled={onClick ? 'true' : 'false'}
        sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          position: 'relative',
          pointerEvents: 'var(--afnm-pendingessencebubble-4-0)',
          background:
            'radial-gradient(circle at 35% 35%, rgba(255, 245, 200, 0.95) 0%, rgba(255, 215, 110, 0.7) 35%, rgba(180, 140, 60, 0.25) 75%, rgba(255, 215, 110, 0) 100%)',
          boxShadow:
            '0 0 22px rgba(255, 215, 110, 0.85), 0 0 44px rgba(255, 215, 110, 0.4), inset 0 0 12px rgba(255, 245, 200, 0.6)',
          animation: 'var(--afnm-finish-pendingessencebubble-4-0)',
          '@keyframes pendingBubbleFloat': {
            '0%, 100%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-8px)' },
          },
          '@keyframes pendingBubbleGlow': {
            '0%, 100%': {
              boxShadow:
                '0 0 22px rgba(255, 215, 110, 0.85), 0 0 44px rgba(255, 215, 110, 0.4), inset 0 0 12px rgba(255, 245, 200, 0.6)',
            },
            '50%': {
              boxShadow:
                '0 0 32px rgba(255, 230, 150, 1), 0 0 64px rgba(255, 215, 110, 0.55), inset 0 0 14px rgba(255, 245, 200, 0.85)',
            },
          },
          '@keyframes essenceCollect': {
            '0%': { transform: 'scale(1)', opacity: 1 },
            '30%': {
              transform: 'scale(1.35)',
              opacity: 1,
              boxShadow:
                '0 0 48px rgba(255, 240, 180, 1), 0 0 96px rgba(255, 220, 130, 0.8), inset 0 0 18px rgba(255, 255, 220, 1)',
            },
            '100%': {
              transform: 'scale(0.2) translateY(-40px)',
              opacity: 0,
            },
          },
          // Pulsing aura ring
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2px solid rgba(255, 235, 170, 0.45)',
            pointerEvents: 'none',
            animation: 'var(--afnm-finish-pendingessencebubble-4-1)',
          },
          '@keyframes essenceRing': {
            '0%': {
              transform: 'scale(0.85)',
              opacity: 0.9,
              borderColor: 'rgba(255, 240, 180, 0.8)',
            },
            '100%': {
              transform: 'scale(1.6)',
              opacity: 0,
              borderColor: 'rgba(255, 240, 180, 0)',
            },
          },
          '&:where([data-hover-enabled="true"]):hover': {
            transform: 'scale(1.08)',
          },
          transition: 'transform 0.2s ease',
        }}
        style={cssVariableStyle({
          '--afnm-finish-pendingessencebubble-4-0': collecting
            ? `essenceCollect 480ms ease-out ${collectDelayMs}ms forwards`
            : `pendingBubbleFloat 3.5s ease-in-out ${delay}s infinite, pendingBubbleGlow 2s ease-in-out ${delay}s infinite`,
          '--afnm-finish-pendingessencebubble-4-1': collecting
            ? 'none'
            : `essenceRing 2.4s ease-out ${delay}s infinite`,
          '--afnm-pendingessencebubble-4-0': collecting ? 'none' : undefined,
          cursor: onClick ? 'pointer' : 'default',
        })}
      >
        {icon && (
          <Box
            component="img"
            src={icon}
            alt={essenceItemName}
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '60%',
              height: '60%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 6px rgba(255, 245, 200, 0.9))',
              pointerEvents: 'none',
            }}
          />
        )}
      </Box>
    </GameTooltip>
  );
};
