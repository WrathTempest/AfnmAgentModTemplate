import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { t } from '../../util/translation';
import { keyframes } from '@mui/material/styles';

interface NewGameBuildPanelProps {
  step: number;
  steps: string[];
  children: ReactNode;
  summary: ReactNode;
}

export const NewGameBuildPanel = ({ step, steps, children, summary }: NewGameBuildPanelProps) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, minWidth: 0 }}>
      <Box
        sx={{
          padding: '14px 18px 16px',
          border: '1px solid #9a703a',
          borderBottom: 'none',
          background: 'var(--creation-material), linear-gradient(125deg, #1d2123, #101518)',
          borderRadius: '4px 4px 0 0',
          '& h2': {
            fontSize: '2em',
            fontWeight: '400',
            lineHeight: '1.35',
          },
          '& > div': {
            borderBottom: '1px solid #a47a3e',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Typography
            component="h2"
            id="creation-step-title"
            sx={{ fontSize: '190%', fontWeight: 600, outline: 'none' }}
          >
            {t(steps[step])}
          </Typography>
          <Typography
            sx={{
              color: 'var(--creation-muted)',
            }}
          >
            {t('Step {step} of {total}', {
              step: step + 1,
              total: steps.length,
            })}
          </Typography>
        </Box>
        <Typography
          sx={{
            mt: 0.5,
            color: 'var(--creation-muted)',
          }}
        >
          {step === 0
            ? t('Shape the physique you were born with.')
            : step === 1
              ? t('Choose how you spent your childhood.')
              : t('Choose a treasure you obtained.')}
        </Typography>
      </Box>
      <Box
        key={step}
        role="region"
        aria-labelledby="creation-step-title"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
          scrollbarColor: '#9a7c43 transparent',
          animation: 'var(--afnm-finish-newgamebuildpanel-6-0)',
          padding: '4px 18px 16px',
          border: '1px solid #9a703a',
          borderTop: 'none',
          borderRadius: '0 0 4px 4px',
          background: 'var(--creation-material), linear-gradient(125deg, #1d2123, #101518)',
          '&::-webkit-scrollbar': {
            width: '7px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#8f7647',
            border: '2px solid #1b1e1c',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
            border: 'none',
          },
          '&::-webkit-scrollbar-button': {
            display: 'none',
          },
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none',
          },
        }}
        style={cssVariableStyle({
          '--afnm-finish-newgamebuildpanel-6-0': `${keyframes`
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
`} 180ms ease-out`,
        })}
      >
        {children}
      </Box>
      {summary}
    </Box>
  );
};
