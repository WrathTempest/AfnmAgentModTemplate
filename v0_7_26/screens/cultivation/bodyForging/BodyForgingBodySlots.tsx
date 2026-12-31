import { Box, Typography } from '@mui/material';
import React, { useContext, useState } from 'react';
import ForgingCircle from './ForgeStatButtons';
import { t } from '../../../util/translation';
import { BodyStatLabels } from './BodyStatLabels';
import { forgingCircle, forgingControlUnit } from './bodyForgingLayout';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import { GameButton } from '../../../components/mui/GameButton';
import { shatterForge } from '../../../store/slices/breakthroughSlice';
import { updatePlayer } from '../../../store/slices/playerSlice';
import { GameDialog } from '../../../components/game/GameDialog';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import type { PhysicalStatistic } from '../../../types/stat';
import { ForgeReveal } from './ForgeReveal';
import { ThemeContext } from '../../../components/contexts/theme/ThemeContext';

const activateWithEnter = (event: React.KeyboardEvent<HTMLButtonElement>) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    event.currentTarget.click();
  }
};

export const BodyForgingBodySlots = ({
  animate = true,
  migration = false,
}: {
  animate?: boolean;
  migration?: boolean;
}) => {
  const [revealingStat, setRevealingStat] = useState<{
    stat: PhysicalStatistic;
    commit: () => void;
  } | null>(null);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const { fontSize } = useContext(ThemeContext);
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const [shatterConfirm, setshatterConfirm] = useState<boolean>(false);

  const forgingCount = breakthrough.bodyForging?.forging?.count ?? 0;
  const shatterCost = forgingCount * 10;
  const insufficientLifespan =
    shatterCost > player.socialStats.lifespan ||
    player.socialStats.lifespan - shatterCost < player.socialStats.age;

  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
        <BodyStatLabels
          animateIn={animate}
          isActive={(stat) => Boolean(breakthrough.bodyForging?.forging?.forgedStats[stat])}
          renderLabel={(stat) => (
            <ForgingCircle
              statName={stat}
              migration={migration}
              forged={breakthrough.bodyForging?.forging?.forgedStats[stat]}
              onForged={(stat, commit) => setRevealingStat({ stat, commit })}
            />
          )}
        />
        {!migration && forgingCount >= 1 && (
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              top: `${(forgingCircle.y + forgingCircle.size * 0.95) / 8.5}%`,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'auto',
            }}
          >
            <GameButton
              onKeyDown={activateWithEnter}
              onClick={() => {
                setshatterConfirm(true);
                playSfx('BreakthroughItemSet');
              }}
              sx={{
                alignSelf: 'center',
                fontSize: `clamp(12px, calc(${forgingControlUnit} * 1.65), 18px)`,
              }}
              disabled={insufficientLifespan}
            >
              {insufficientLifespan ? t('Insufficient Lifespan') : t('Shatter Forging')}
            </GameButton>
          </Box>
        )}
        {shatterConfirm && (
          <GameDialog
            id={'forgingShatterConfirm'}
            onClose={() => setshatterConfirm(false)}
            closeSfx="BreakthroughItemRemove"
            width="xs"
            height={`min(${Math.max(350, fontSize * 25)}px, 80vh)`}
            showBackdrop
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                flexGrow: 1,
                minHeight: 0,
                width: '100%',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  flexGrow: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    pt: 5,
                    pb: 2,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                      color: 'orange',
                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;',
                      alignSelf: 'center',
                    }}
                  >
                    {t('Shatter Your Forging?')}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '110%',
                      color: 'tan',
                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;',
                      alignSelf: 'center',
                      textAlign: 'center',
                      mt: 1,
                    }}
                  >
                    {parseTooltipLine(
                      t(
                        'Undoes all <num>{num}</num> of your forgings. Consumed primers and infusion reagents are not returned.<br><bad>This cannot be undone.</bad>',
                        {
                          num: breakthrough.bodyForging?.forging?.count ?? 0,
                        },
                      ),
                    )}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '110%',
                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;',
                      alignSelf: 'center',
                      mt: 1,
                    }}
                  >
                    {parseTooltipLine(
                      t('Costs <num>{years}</num> years of lifespan.', {
                        years: shatterCost,
                      }),
                    )}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center', flexShrink: 0, pt: 2, pb: 3 }}>
                <GameButton
                  onKeyDown={activateWithEnter}
                  onClick={() => {
                    setshatterConfirm(false);
                    const newPlayer = { ...player, socialStats: { ...player.socialStats } };
                    newPlayer.socialStats.lifespan = newPlayer.socialStats.lifespan - shatterCost;
                    playSfx('CrystalCrack');
                    dispatch(updatePlayer(newPlayer));
                    dispatch(shatterForge());
                  }}
                  sx={{ alignSelf: 'center' }}
                  disabled={insufficientLifespan}
                >
                  {insufficientLifespan ? t('Insufficient Lifespan') : t('Shatter')}
                </GameButton>
              </Box>
            </Box>
          </GameDialog>
        )}
      </Box>
      {revealingStat && (
        <ForgeReveal
          stat={revealingStat.stat}
          animate={animate}
          onCommit={revealingStat.commit}
          onComplete={() => setRevealingStat(null)}
        />
      )}
    </Box>
  );
};
