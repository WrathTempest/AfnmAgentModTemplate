import React from 'react';
import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { Nameplate } from './Nameplate';
import { getRankBand } from '../../data/tournament/tournamentStanding';
import { t } from '../../util/translation';

/* ------------------------------------------------------------------------- *
 * The player's live standing, shown at the right of the fight bar: the rank
 * band they would place in if they lost their current match. It climbs as
 * they win (the losers of each round share a placement band), so before the
 * first bout it reads the bottom band and, once they are champion, "Rank 1".
 * When a run ends this is exactly the placement they finished on.
 * ------------------------------------------------------------------------- */

/** Gold/silver/bronze for the podium places, matching the final-standings shelf. */
const tierFor = (bestRank: number): 'gold' | 'silver' | 'bronze' | undefined =>
  bestRank === 1 ? 'gold' : bestRank === 2 ? 'silver' : bestRank === 3 ? 'bronze' : undefined;

export const TournamentRank: React.FC = () => {
  const previousRounds = useSelector((state: RootState) => state.tournament.previousRounds);
  const currentRound = useSelector((state: RootState) => state.tournament.currentRound);
  const thirdPlaceRound = useSelector((state: RootState) => state.tournament.thirdPlaceRound);

  const band = getRankBand(previousRounds, currentRound, thirdPlaceRound);
  if (!band) return null;

  const rankText = band.start === band.end ? String(band.start) : `${band.start}-${band.end}`;
  const tier = tierFor(band.start);
  const rankColour =
    tier === 'gold'
      ? '#ffe08a'
      : tier === 'silver'
        ? '#dfe4ea'
        : tier === 'bronze'
          ? '#e0a060'
          : '#f4dc95';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Nameplate title={t('Rank')} width={150} height={32} />
      <Typography
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '150%',
          letterSpacing: '2px',
          lineHeight: 1.1,
          textShadow: '0 2px 3px rgba(0,0,0,.7), 0 0 12px rgba(120,80,10,.55)',
          textAlign: 'center',
        }}
        style={{
          color: rankColour,
        }}
      >
        {t('Rank {n}', { n: rankText })}
      </Typography>
    </Box>
  );
};
