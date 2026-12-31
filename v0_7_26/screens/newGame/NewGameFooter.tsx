import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import { t } from '../../util/translation';
import creationCorner from './creationCorner.svg';

interface NewGameFooterProps {
  step: number;
  steps: string[];
  points: number;
  birthName: string;
  backgroundName: string | undefined;
  treasureName: string | undefined;
  missingForename: boolean;
  nobleSurname: boolean;
  goToStep: (next: number) => void;
  onBackToMenu: () => void;
  onStart: () => void;
}

export const NewGameFooter = ({
  step,
  steps,
  points,
  birthName,
  backgroundName,
  treasureName,
  missingForename,
  nobleSurname,
  goToStep,
  onBackToMenu,
  onStart,
}: NewGameFooterProps) => {
  return (
    <Box
      component="footer"
      sx={{
        flexShrink: 0,
        borderColor: '#796346',
        marginTop: '5px',
        paddingBlock: '14px',
        '& nav': {
          padding: '0',
          overflow: 'hidden',
          border: '1px solid #796346',
          borderRadius: '4px',
          background: 'var(--creation-material), linear-gradient(120deg, #1c2022, #0f1417)',
          outline: '1px solid #a47a3e22',
          outlineOffset: '-4px',
          position: 'relative',
        },
        '& nav button': {
          border: 'none',
          borderRight: '1px solid #584f3b',
          height: '100%',
          background: 'transparent',
          color: '#e8bc58',
          padding: '10px 18px',
        },
        '& nav li:last-child button': {
          borderRight: 'none',
        },
        "& nav button[aria-current='step']": {
          color: '#ffe6a0',
          background: '#47381e',
          boxShadow: 'inset 0 0 0 1px #d5ad4b, inset 0 3px 0 #f0cd70',
          textShadow: 'none',
        },
        '& nav button[aria-current=\'step\'] > span[aria-hidden="true"] + .MuiTypography-root': {
          color: '#fff0bc',
          fontWeight: '600',
        },
        '& nav::before': {
          display: 'none',
          content: "''",
          position: 'absolute',
          width: '24px',
          height: '24px',
          background: 'var(--afnm-ring-newgamefooter-0-0)',
          pointerEvents: 'none',
          top: '0',
          left: '0',
        },
        '& nav::after': {
          display: 'none',
          content: "''",
          position: 'absolute',
          width: '24px',
          height: '24px',
          background: 'var(--afnm-ring-newgamefooter-0-1)',
          pointerEvents: 'none',
          bottom: '0',
          right: '0',
          transform: 'rotate(180deg)',
        },
      }}
      style={cssVariableStyle({
        '--afnm-ring-newgamefooter-0-0': `url("${creationCorner}") no-repeat`,
        '--afnm-ring-newgamefooter-0-1': `url("${creationCorner}") no-repeat`,
      })}
    >
      {step === 2 ? (
        <Box
          aria-live="polite"
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 1,
            height: "27px",
            minHeight: "27px",
            maxHeight: "27px"
          }}>
          {missingForename && (
            <Typography
              sx={{
                fontSize: "90%",
                color: '#ffa298'
              }}>
              {t('Please enter a forename to start the game.')}
            </Typography>
          )}
          {nobleSurname && (
            <Typography
              sx={{
                fontSize: "90%",
                color: '#ffa298'
              }}>
              {t('This surname belongs to a noble house and cannot be used.')}
            </Typography>
          )}
          {points > 0 && (
            <Typography
              sx={{
                fontSize: "90%",
                color: 'var(--creation-muted)'
              }}>
              {t('You have {points} unspent stat points.', { points })}
            </Typography>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            height: "27px",
            minHeight: "27px",
            maxHeight: "27px"
          }} />
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(100px, 1fr) minmax(0, 4fr) minmax(100px, 1fr)',
          alignItems: 'center',
          gap: 3,
          // Only the Back and Next/Start actions use the shared button decoration.
          '& > button.MuiButton-root::before, & > button.MuiButton-root::after': {
            display: 'block',
          },
        }}
      >
        <GameButton onClick={() => (step > 0 ? goToStep(step - 1) : onBackToMenu())} sx={{ py: 1 }}>
          {t('Back')}
        </GameButton>
        <Box component="nav" aria-label={t('Character creation progress')}>
          <Box
            component="ol"
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              listStyle: 'none',
              m: 0,
              p: 0,
              gap: 0,
            }}
          >
            {steps.map((label, index) => (
              <Box component="li" key={label} sx={{ minWidth: 0 }}>
                <GameButton
                  aria-current={step === index ? 'step' : undefined}
                  aria-label={`${index + 1}. ${t(label)}`}
                  onClick={() => goToStep(index)}
                  disabled={index === 2 && !backgroundName}
                  sx={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    textTransform: 'none',
                    fontSize: '100%',
                    whiteSpace: 'normal',
                    color: 'text.primary',
                    textShadow: 'none',
                    '&:hover': {
                      borderColor: '#d4af37',
                      backgroundColor: 'rgba(147, 104, 20, 0.18)',
                    },
                    '&:focus-visible': {
                      outline: '2px solid #d4af37',
                      outlineOffset: 2,
                    },
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    gap: 0.5,
                    p: 1,
                    border: 'none',
                    borderRadius: 0,
                    boxShadow: 'none',
                    background: 'var(--afnm-newgamefooter-11-0)',
                    '&::before, &::after': { display: 'none' },
                  }}
                  style={cssVariableStyle({
                    '--afnm-newgamefooter-11-0': step === index ? 'rgba(166,126,65,0.12)' : 'none',
                    borderTop:
                      step === index ? '2px solid #d4af37' : '2px solid rgba(166, 126, 65, 0.25)',
                  })}
                >
                  {step === index && (
                    <Box
                      component="span"
                      sx={{
                        position: 'absolute',
                        inset: '0',
                        pointerEvents: 'none',
                        '& > span': {
                          position: 'absolute',
                          width: '24px',
                          height: '24px',
                          background: 'var(--afnm-ring-newgamefooter-12-0)',
                        },
                        '& :nth-of-type(1)': {
                          top: '0',
                          left: '0',
                        },
                        '& :nth-of-type(2)': {
                          top: '0',
                          right: '0',
                          transform: 'rotate(90deg)',
                        },
                        '& :nth-of-type(3)': {
                          bottom: '0',
                          right: '0',
                          transform: 'rotate(180deg)',
                        },
                        '& :nth-of-type(4)': {
                          bottom: '0',
                          left: '0',
                          transform: 'rotate(270deg)',
                        },
                      }}
                      aria-hidden="true"
                      style={cssVariableStyle({
                        '--afnm-ring-newgamefooter-12-0': `url("${creationCorner}") no-repeat`,
                      })}
                    >
                      <Box component="span" />
                      <Box component="span" />
                      <Box component="span" />
                      <Box component="span" />
                    </Box>
                  )}
                  <Typography component="span" noWrap sx={{
                    fontSize: '100%'
                  }}>
                    {index === 0 ? t('Birth ({points} points)', { points }) : `${t(label)}`}
                  </Typography>
                  <Typography
                    component="span"
                    noWrap
                    sx={{
                      fontSize: "100%",
                      display: 'block',
                      color: '#f1ca70'
                    }}>
                    {index === 0
                      ? t(birthName)
                      : index === 1
                        ? t(backgroundName ?? '???')
                        : t(treasureName ?? '???')}
                  </Typography>
                </GameButton>
              </Box>
            ))}
          </Box>
        </Box>
        <GameButton
          disabled={
            (step === 1 && !backgroundName) ||
            (step === 2 && (!backgroundName || !treasureName || missingForename || nobleSurname))
          }
          onClick={() => (step < 2 ? goToStep(step + 1) : onStart())}
          sx={{ py: 1 }}
          fancyBorder
        >
          {step === 2 ? t('Start Game') : t('Next')}
        </GameButton>
      </Box>
    </Box>
  );
};
