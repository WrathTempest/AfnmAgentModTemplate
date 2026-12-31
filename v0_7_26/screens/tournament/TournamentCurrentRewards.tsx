import React from 'react';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { Nameplate } from './Nameplate';
import { cumulativeRewardsForRank, getRankBand } from '../../data/tournament/tournamentStanding';
import { useTournamentConfig } from './useTournament';
import { TournamentRewardIcons } from './TournamentRewardIcons';
import { t } from '../../util/translation';

/* ------------------------------------------------------------------------- *
 * The prize the player is currently in line for, shown at the fight bar beside
 * their live rank: the FULL haul their current placement band pays, every
 * shallower rung folded in, so it matches the prizes dialog, the final standings
 * and what the payout hands over. It climbs with them, and shows nothing while
 * they are still below the paying placements (outside the top eight) or when the
 * tournament has no rewards.
 * ------------------------------------------------------------------------- */

export const TournamentCurrentRewards: React.FC = () => {
  const previousRounds = useSelector((state: RootState) => state.tournament.previousRounds);
  const currentRound = useSelector((state: RootState) => state.tournament.currentRound);
  const thirdPlaceRound = useSelector((state: RootState) => state.tournament.thirdPlaceRound);
  const rewards = useTournamentConfig()?.rewards;

  if (!rewards || rewards.length === 0) return null;
  const band = getRankBand(previousRounds, currentRound, thirdPlaceRound);
  if (!band) return null;
  // The best rank in the band: the whole band pays the same rungs, so either end gives
  // the same haul, and an empty one means they are not yet in the placements.
  const haul = cumulativeRewardsForRank(band.start, rewards);
  if (haul.money === 0 && haul.favour === 0 && haul.items.length === 0) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <Nameplate title={t('Prize')} width={150} height={32} />
      {/* A champion's haul is several rungs of prizes; it stays on one line so the bar reads
          as a single strip of prizes rather than a block growing upward into the bracket. The
          icon size is dialled down here so a full Rank 1 haul (money + crystal + fruit + insignia
          + sash + two recipes = 7 chips) does not push the leftmost chip past the centred
          LEAVE button plaque and clip into it. */}
      <TournamentRewardIcons
        money={haul.money}
        favour={haul.favour}
        items={haul.items}
        size={32}
        singleRow
      />
    </Box>
  );
};
