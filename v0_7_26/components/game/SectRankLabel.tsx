import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { tutorialComplete } from '../../data/quests/questFlags';
import type { RootState } from '../../store';
import type { SectRank } from '../../types/sect';
import type { Translatable } from '../../types/translatable';
import { t, tr } from '../../util/translation';

const rankNames: Record<SectRank, Translatable> = {
  outerDisciple: tr('Outer Disciple', {}, 'sectRank'),
  innerDisciple: tr('Inner Disciple', {}, 'sectRank'),
  coreDisciple: tr('Core Disciple', {}, 'sectRank'),
  elder: tr('Elder', {}, 'sectRank'),
};

export function SectRankLabel({ variant = 'badge' }: { variant?: 'badge' | 'text' }) {
  const rank = useSelector((state: RootState) => state.sect.rank);
  const hasCompletedInduction = useSelector(
    (state: RootState) => state.gameData.flags[tutorialComplete],
  );

  if (!hasCompletedInduction) return null;

  if (variant === 'text') {
    return (
      <Typography sx={{ color: 'inherit', textAlign: 'right' }}>
        {t('Sect Rank:')}{' '}
        <Box component="span" sx={{ fontWeight: 600 }}>
          {t(rankNames[rank])}
        </Box>
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        alignSelf: 'center',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: 1,
        maxWidth: '100%',
        px: 1,
        py: 0.1,
        border: '2px outset #719985',
        borderRadius: '4px',
        background: 'linear-gradient(180deg, #31584b, #19382f)',
        boxShadow: 'inset 0 1px 0 rgba(210, 240, 218, 0.18), 0 1px 2px rgba(0, 0, 0, 0.35)',
        color: 'white',
        textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
      }}
    >
      <Typography component="span" sx={{ fontSize: '120%', color: 'inherit' }}>
        {t('Sect Rank:')}
      </Typography>
      <Typography component="span" sx={{ fontSize: '120%', fontWeight: 600, color: 'inherit' }}>
        {t(rankNames[rank])}
      </Typography>
    </Box>
  );
}
