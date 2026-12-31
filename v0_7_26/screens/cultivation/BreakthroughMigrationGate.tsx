import { SfxManagerContext } from '../../components/audio/AudioManagerContext';
import awakeningSound from '../../assets/soundEffect/cultivation/awakening.ogg';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { StatBoonsTooltip } from '../../components/game/StatBoonsTooltip';
import { getEffectivePhysicalStats } from '../../util/getEffectivePhysicalStats';
import { useContext, useEffect, useState, type ReactNode } from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { physicalStatistics, statToName, type PhysicalStatistic } from '../../types/stat';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { getBreakthroughMigrationStage } from '../../util/breakthroughMigration';
import { getAwakenedPath, hasAwakenedAllForgedStats } from '../../util/getMeridianEffects';
import {
  completeBreakthroughMigration,
  migrateMeridianAwakening,
} from '../../store/slices/breakthroughMigrationActions';
import { t } from '../../util/translation';
import { BodyForgingBody } from './bodyForging/BodyForgingBody';
import { BodyForgingBodySlots } from './bodyForging/BodyForgingBodySlots';
import { BodyStatLabels } from './bodyForging/BodyStatLabels';
import ForgingCircle from './bodyForging/ForgeStatButtons';
import { preloadForgingArtwork } from './bodyForging/bodyForgingLayout';
import { MeridianAwakeningDialog } from './meridianOpening/MeridianAwakeningDialog';

/** Mount gameplay only after the loaded character's obsolete breakthroughs are replaced. */
export function BreakthroughMigrationGate({ children }: { children: ReactNode }) {
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const dispatch = useDispatch<AppDispatch>();
  const { playSfx } = useContext(SfxManagerContext);
  const [selectedStat, setSelectedStat] = useState<PhysicalStatistic>();
  const vfx = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animate = !vfx.accessibilityMode && !reducedMotion && vfx.quality !== 'off';
  const stage = getBreakthroughMigrationStage(player.realm, breakthrough);
  useEffect(() => {
    if (stage) preloadForgingArtwork();
    setSelectedStat(undefined);
  }, [stage]);
  if (!stage) return children;
  const forging = stage === 'bodyForging';
  const stats = physicalStatistics.filter(
    (stat) => breakthrough.bodyForging?.forging?.forgedStats[stat],
  );
  const count = forging
    ? stats.length
    : stats.filter((stat) => getAwakenedPath(breakthrough, stat)).length;
  const total = forging ? 3 : stats.length;
  const complete = forging ? count === 3 : hasAwakenedAllForgedStats(breakthrough);
  return (
    <GameDialog id="breakthroughMigration" fullScreen removePad showBackdrop>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          height: '100%',
          boxSizing: 'border-box',
          minHeight: 0,
          p: 2,
          gap: 1,
        }}
      >
        <Typography variant="h5">
          {forging ? t('Save Migration: Body Forging') : t('Save Migration: Meridian Opening')}
        </Typography>
        <Typography sx={{ textAlign: 'center', maxWidth: 900 }}>
          {forging
            ? t(
                'The heavens have shifted and Body Forging has changed. Choose three stats to forge. These choices are permanent.',
              )
            : t(
                'The heavens have shifted and Meridian Opening has changed. Choose an awakening path for each forged stat.',
              )}
        </Typography>
        <Typography>{t('Selected {count} / {total}', { count, total })}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
          {physicalStatistics.map((stat) => (
            <Typography key={stat}>
              {t(statToName[stat], {}, 'physicalStat')}:{' '}
              {getEffectivePhysicalStats(player.physicalStats, breakthrough)[stat]}
            </Typography>
          ))}
        </Box>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            position: 'relative',
            containerType: 'size',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Box sx={{ position: 'relative', width: 'min(70cqw, 90cqh)', aspectRatio: '1' }}>
            <BodyForgingBody energyFlow={!forging} forgedOnly={!forging}>
              {forging ? (
                <BodyForgingBodySlots migration animate={animate} />
              ) : (
                <BodyStatLabels
                  stats={stats}
                  animateIn={animate}
                  isActive={(stat) => Boolean(getAwakenedPath(breakthrough, stat))}
                  renderLabel={(stat) => (
                    <GameTooltip
                      provider={() => (
                        <StatBoonsTooltip stat={stat} player={player} breakthrough={breakthrough} />
                      )}
                    >
                      <ForgingCircle
                        statName={stat}
                        forged={Boolean(getAwakenedPath(breakthrough, stat))}
                        ariaLabel={t('Awaken {stat}', {
                          stat: t(statToName[stat], {}, 'physicalStat'),
                        })}
                        onSelect={() => setSelectedStat(stat)}
                      />
                    </GameTooltip>
                  )}
                />
              )}
            </BodyForgingBody>
          </Box>
        </Box>
        <GameButton disabled={!complete} onClick={() => dispatch(completeBreakthroughMigration())}>
          {t('Continue')}
        </GameButton>
      </Box>
      {!forging && selectedStat && (
        <MeridianAwakeningDialog
          stat={selectedStat}
          value={getEffectivePhysicalStats(player.physicalStats, breakthrough)[selectedStat]}
          activePathName={getAwakenedPath(breakthrough, selectedStat)}
          onSelect={(path) => {
            if (dispatch(migrateMeridianAwakening(selectedStat, path))) {
              playSfx(awakeningSound, false, 1);
              setSelectedStat(undefined);
            }
          }}
          onClose={() => setSelectedStat(undefined)}
        />
      )}
    </GameDialog>
  );
}
