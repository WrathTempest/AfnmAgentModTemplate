import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useState } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { Replay, Done, Close } from '@mui/icons-material';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import {
  FORMATION_BRONZE,
  FORMATION_CARVE,
  FORMATION_GOLD,
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
} from './FormationParchment';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { formationSidepanel } from '../../data/tutorial/tutorialIds';
import { t } from '../../util/translation';

interface FormationControlPanelProps {
  solved: boolean;
  targetsMet: number;
  targetsTotal: number;
  onReset: () => void;
  onContinue: () => void;
  onGiveUp: () => void;
  /** Saved-layout management UI, rendered below the action buttons. */
  layoutSlot?: React.ReactNode;
}

export const FormationControlPanel: React.FC<FormationControlPanelProps> = React.memo(
  ({ solved, targetsMet, targetsTotal, onReset, onContinue, onGiveUp, layoutSlot }) => {
    const [confirmGiveUp, setConfirmGiveUp] = useState(false);
    return (
      <TutorialWrapper elementId={formationSidepanel}>
        <Box
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onMouseMove={(e) => e.stopPropagation()}
          sx={{
            position: "absolute",
            top: "50%",
            right: 20,
            transform: 'translateY(-50%)',
            zIndex: 300,
            width: 240,
            pointerEvents: 'auto'
          }}>
          <Box
            sx={{
              position: 'relative',
              background: '#0a0705',
              borderRadius: 1,
              boxShadow: '0 4px 18px rgba(0,0,0,0.7)',
            }}
            style={{
              border: `1px solid ${FORMATION_GOLD_DEEP}88`,
            }}
          >
            <Box
              sx={{
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              {/* Counter disc */}
              <Box
                sx={{
                  position: 'relative',
                  width: 130,
                  height: 130,
                  borderRadius: '50%',
                  background: 'url(#formation-stone-disc)',
                  backgroundColor: '#1a1410',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                style={{
                  boxShadow: `
                inset 0 2px 2px rgba(255,210,140,0.22),
                inset 0 -2px 3px rgba(0,0,0,0.8),
                inset 0 0 0 1.5px ${FORMATION_CARVE},
                inset 0 0 0 4px ${FORMATION_BRONZE},
                inset 0 0 0 5.5px ${FORMATION_CARVE},
                0 6px 16px rgba(0,0,0,0.7)
                ${solved ? `, 0 0 32px ${FORMATION_GOLD}99` : ''}
              `,
                  animation: solved ? 'formationGlowPulse 2s ease-in-out infinite' : undefined,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '150%',
                    mb: 0.25,
                  }}
                  style={{
                    color: FORMATION_GOLD_DEEP,
                    textShadow: `0 1px 0 ${FORMATION_CARVE}`,
                  }}
                >
                  {t('Active')}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '250%',
                    lineHeight: 1,
                    fontWeight: 700,
                  }}
                  style={{
                    color: solved ? FORMATION_GOLD_BRIGHT : '#d8b87a',
                    textShadow: solved
                      ? `0 0 14px ${FORMATION_GOLD}, 0 1px 0 ${FORMATION_GOLD_DEEP}`
                      : `0 1px 0 ${FORMATION_CARVE}`,
                    filter: solved ? 'url(#formation-gold-glow)' : undefined,
                  }}
                >
                  {targetsMet}/{targetsTotal}
                </Typography>
              </Box>

              <Divider sx={{ width: '100%', my: 0.5, opacity: 0.5 }} />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
                <GameButton
                  onClick={onReset}
                  sx={{ width: '100%', justifyContent: 'center', gap: 1.5 }}
                >
                  <Replay fontSize="small" />
                  <Typography sx={{ fontFamily: 'fancyFont' }}>{t('Reset')}</Typography>
                </GameButton>
                <GameButton
                  onClick={() => setConfirmGiveUp(true)}
                  sx={{
                    width: '100%',
                    justifyContent: 'center',
                    gap: 1.5,
                    color: '#d8a39a',
                  }}
                >
                  <Close fontSize="small" />
                  <Typography sx={{ fontFamily: 'fancyFont' }}>{t('Give Up')}</Typography>
                </GameButton>
                <GameButton
                  keybinding="Enter"
                  fancyBorder
                  onClick={onContinue}
                  disabled={!solved}
                  sx={{
                    width: '100%',
                    justifyContent: 'center',
                    gap: 1.5,
                    color: 'var(--afnm-ring-formationcontrolpanel-15-0)',
                    boxShadow: 'var(--afnm-ring-formationcontrolpanel-15-1)',
                  }}
                  style={cssVariableStyle({
                    '--afnm-ring-formationcontrolpanel-15-0': FORMATION_GOLD_BRIGHT,
                    '--afnm-ring-formationcontrolpanel-15-1': `0 0 14px ${FORMATION_GOLD}66`,
                  })}
                >
                  <Done fontSize="small" />
                  <Typography sx={{ fontFamily: 'fancyFont' }}>{t('Inscribe')}</Typography>
                </GameButton>
              </Box>

              {layoutSlot}
            </Box>
          </Box>

          {confirmGiveUp && (
            <GameDialog
              id="formation-give-up-confirm"
              showBackdrop
              width="sm"
              height="30vh"
              onClose={() => setConfirmGiveUp(false)}
              title={t('Give Up')}
            >
              <Box sx={{
                flexGrow: 1
              }} />
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: "120%",
                  my: 5
                }}>
                {t('Are you sure you want to abandon the formation?')}
              </Typography>
              <GameButton
                keybinding="Enter"
                sx={{ alignSelf: 'center', fontSize: '120%', px: 3 }}
                onClick={() => {
                  setConfirmGiveUp(false);
                  onGiveUp();
                }}
              >
                {t('Give Up')}
              </GameButton>
              <Box sx={{
                flexGrow: 1
              }} />
            </GameDialog>
          )}
        </Box>
      </TutorialWrapper>
    );
  },
);
