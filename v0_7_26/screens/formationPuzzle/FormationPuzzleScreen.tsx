import { useTheme } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { FormationGrid } from './FormationGrid';
import {
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
  FormationGlobalStyles,
  FormationParchment,
  FormationSvgDefs,
} from './FormationParchment';
import { t } from '../../util/translation';

export const FormationPuzzleScreen = () => {
  const inlineStyleTheme = useTheme();

  const active = useSelector((s: RootState) => s.formationPuzzle.active);
  if (!active) return null;

  return (
    <Box
      role="region"
      aria-label={t('Formation puzzle')}
      sx={{
        flexGrow: 1,
        position: 'relative',
        background: '#131811',
      }}
    >
      <FormationGlobalStyles />
      <FormationSvgDefs />
      <FormationParchment />
      <Box
        sx={{
          width: '100%',
          height: '100%',
          position: 'relative',
          animation: 'formationUnfurl 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',

          '@keyframes formationUnfurl': {
            from: { transform: 'scale(0.96)', opacity: 0 },
            to: { transform: 'scale(1)', opacity: 1 },
          },
        }}
      >
        {/* Visually hidden h1 so screen-reader users get a single, clear
            title for the puzzle screen instead of jumping straight into
            unnamed interactive children. The puzzle's own displayName
            (rendered in the visible title bar below) takes precedence for
            sighted players; this fallback is used when none was provided. */}
        <Typography
          component="h1"
          sx={{
            position: 'absolute',
            width: 1,
            height: 1,
            padding: 0,
            overflow: 'hidden',
            clip: 'rect(0,0,0,0)',
            whiteSpace: 'nowrap',
            border: 0,
          }}
          style={{
            margin: inlineStyleTheme.spacing(-1),
          }}
        >
          {t(active.displayName ?? 'Inscribing a formation')}
        </Typography>
        {/* Visible puzzle title. The flagPrefix would also work as a stable
            identifier, but displayName is the human-readable name the puzzle
            author chose, and is what the player will recognise when comparing
            against the activity log. Sits at the very top of the screen so it
            is always in view regardless of how the puzzle is panned or zoomed. */}
        <Box
          data-testid="formation-puzzle-title"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 400,
            pt: 1.5,
          }}
        >
          <Typography
            component="div"
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '160%',
              fontWeight: 700,
              letterSpacing: '0.04em',
              px: 3,
              py: 0.5,
              background: 'linear-gradient(180deg, rgba(10,7,5,0.85) 0%, rgba(10,7,5,0.65) 100%)',
            }}
            style={{
              color: FORMATION_GOLD_BRIGHT,
              textShadow: `0 0 12px ${FORMATION_GOLD_DEEP}, 0 2px 4px rgba(0,0,0,0.85)`,
              borderTop: `1.5px solid ${FORMATION_GOLD_DEEP}`,
              borderBottom: `1.5px solid ${FORMATION_GOLD_DEEP}`,
            }}
          >
            {t(active.displayName ?? 'Inscribing a formation')}
          </Typography>
        </Box>
        <FormationGrid />
      </Box>
    </Box>
  );
};
