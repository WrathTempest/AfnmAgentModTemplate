import { useTheme } from '@mui/material/styles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { TournamentRewardIcons } from './TournamentRewardIcons';
import { cumulativeRewardsForRank } from '../../data/tournament/tournamentStanding';
import { useTournamentConfig } from './useTournament';

/* ------------------------------------------------------------------------- *
 * The prizes at stake, shown once as the player steps into the arena: the
 * placement ladder from the top eight up to the champion, read from the
 * tournament's own `rewards`. Each rung shows the FULL haul for finishing
 * there, every shallower rung folded in, because the payout pays them all: the
 * champion's row is the whole run's winnings, not just the champion's rung.
 * Dismissed with a single button to begin the bracket.
 * ------------------------------------------------------------------------- */

/** 'Champion' for the top rung, otherwise 'Top N'. */
const placementLabel = (placementMin: number): string =>
  placementMin <= 1 ? t('Champion') : t('Top {n}', { n: String(placementMin) });

export const TournamentRewardsDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dynamicStyleTheme = useTheme();

  const rewards = useTournamentConfig()?.rewards;
  const playSfx = usePlaySfx();

  // Deepest run at the top of the ladder (top eight) climbing down to the champion, each rung
  // carrying the accumulated haul a finish there actually pays out.
  const tiers = React.useMemo(
    () =>
      rewards
        ? [...rewards]
            .sort((a, b) => b.placementMin - a.placementMin)
            .map((tier) => ({
              placementMin: tier.placementMin,
              ...cumulativeRewardsForRank(tier.placementMin, rewards),
            }))
        : [],
    [rewards],
  );

  return (
    <GameDialog id="tournament-rewards" width="md" height="60vh" showBackdrop title={t('Prizes')}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: 8,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 1.5,
            width: '100%',
            flexGrow: 1,
            overflowY: 'auto',
          }}
        >
          {[...tiers].reverse().map((tier) => (
            <Box
              key={tier.placementMin}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                py: 1,
                borderTop: '1px solid rgba(200,160,90,0.28)',
              }}
            >
              <Typography
                sx={(_theme) => ({
                  fontFamily: 'fancyFont',
                  fontSize: '115%',
                  letterSpacing: '1px',
                  minWidth: 132,
                })}
                style={{
                  color:
                    dynamicStyleTheme.palette.mode === 'dark'
                      ? tier.placementMin <= 1
                        ? '#ffe08a'
                        : '#e6dab2'
                      : '#3E2723',
                  textShadow:
                    tier.placementMin <= 1 && dynamicStyleTheme.palette.mode === 'dark'
                      ? '0 0 10px rgba(255,205,120,.5)'
                      : undefined,
                }}
              >
                {placementLabel(tier.placementMin)}
              </Typography>
              <TournamentRewardIcons
                money={tier.money}
                favour={tier.favour}
                items={tier.items}
                size={52}
              />
            </Box>
          ))}
        </Box>

        <GameButton
          autoFocus
          keybinding="Enter"
          fancyBorder
          sx={{ my: 2, px: 4, fontSize: '150%', fontFamily: 'fancyFont' }}
          onClick={() => {
            playSfx('Confirm');
            onClose();
          }}
        >
          <Box>{t('Enter')}</Box>
        </GameButton>
      </Box>
    </GameDialog>
  );
};
