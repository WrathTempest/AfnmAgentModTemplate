import { getForgedPathDisplayName } from '../../../types/forgeThreshold';
import { useContext } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { GameDialog } from '../../../components/game/GameDialog';
import { GameIconButton } from '../../../components/mui/GameIconButton';
import { buttonSelectedStyles } from '../../../components/mui/buttonSelectedStyles';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import { forgedStats } from '../../../data/thresholdEffects/forgedStats';
import type { PhysicalStatistic } from '../../../types';
import { getGlobalLanguage, t } from '../../../util/translation';
import { AwakeningPreview } from './AwakeningPreview';
import { AwakeningPathEffects } from './AwakeningPathEffects';
import { awakeningPathPositions } from './awakeningPathShader';

interface Props {
  stat: PhysicalStatistic;
  value: number;
  activePathName?: string;
  onSelect: (pathName: string) => void;
  onClose: () => void;
}

export function MeridianAwakeningDialog({ stat, value, activePathName, onSelect, onClose }: Props) {
  const theme = useTheme();
  const { accessibilityMode } = useContext(VfxContext);
  const paths = Object.values(forgedStats[stat].paths);
  const triangularLayout = paths.length === awakeningPathPositions.length;
  return (
    <GameDialog
      id="meridianAwakening"
      fullScreen
      showBackdrop
      removeBorder
      removePad
      dialogZIndex={theme.zIndex.modal + 2}
      onClose={onClose}
      closeButtonSx={{
        width: 64,
        height: 64,
        top: 56,
        right: 24,
        '& .MuiSvgIcon-root': { fontSize: 36 },
      }}
      backgroundPaper={
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.99)',
            animation: accessibilityMode ? 'none' : 'awakeningFadeIn 450ms ease-out both',
            '@keyframes awakeningFadeIn': {
              from: { opacity: 0 },
              to: { opacity: 1 },
            },
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        />
      }
    >
      <Box
        sx={{
          height: '100%',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
        }}
      >
        <Box
          sx={{
            position: 'relative',
            width: 'min(900px, 92vw, calc((100dvh - 140px) * 1.2))',
            aspectRatio: triangularLayout ? '6/5' : undefined,
            containerType: 'size',
            ...(!triangularLayout && {
              containerType: 'inline-size',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 4,
              py: 3,
              maxHeight: 'calc(100dvh - 160px)',
              overflowY: 'auto',
            }),
          }}
        >
          {triangularLayout && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                animation: accessibilityMode ? 'none' : 'awakeningFadeIn 400ms ease-out 450ms both',
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            >
              <AwakeningPathEffects
                activeOption={paths.findIndex((path) => path.name === activePathName)}
              />
            </Box>
          )}
          <Typography
            sx={{
              position: triangularLayout ? 'absolute' : 'relative',
              left: triangularLayout ? '50%' : undefined,
              top: triangularLayout ? '56%' : undefined,
              transform: triangularLayout ? 'translate(-50%, -50%)' : undefined,
              gridColumn: triangularLayout ? undefined : '1 / -1',
              textAlign: 'center',
              fontFamily: 'fancyFont',
              fontSize: 'clamp(32px, 8cqw, 72px)',
              lineHeight: 1,
              color: '#ffd159',
              textShadow: '0 0 20px rgba(255, 209, 89, 0.45)',
              pointerEvents: 'none',
            }}
          >
            {value.toLocaleString(getGlobalLanguage())}
          </Typography>
          {paths.map((path, option) => (
            <Box
              key={path.name}
              sx={{
                position: triangularLayout ? 'absolute' : 'relative',
                left: triangularLayout ? `${awakeningPathPositions[option][0] * 100}%` : undefined,
                top: triangularLayout ? `${awakeningPathPositions[option][1] * 100}%` : undefined,
                transform: triangularLayout ? 'translate(-50%, -50%)' : undefined,
                width: triangularLayout ? '32%' : '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                animation: accessibilityMode
                  ? 'none'
                  : triangularLayout
                    ? 'awakeningOptionSpread 750ms cubic-bezier(0.16, 1, 0.3, 1) 100ms both'
                    : 'awakeningFadeIn 600ms ease-out 100ms both',
                '@keyframes awakeningOptionSpread': {
                  from: { left: '50%', top: '50%', opacity: 0 },
                  to: { opacity: 1 },
                },
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            >
              <GameTooltip
                placement="avoid"
                provider={() => (
                  <GameTooltipBox>
                    <Typography sx={{ fontSize: '150%', fontWeight: 600, mb: 1 }}>
                      {t(getForgedPathDisplayName(path, value, forgedStats[stat].thresholds))}
                    </Typography>
                    <AwakeningPreview
                      stat={stat}
                      value={value}
                      pathName={path.name}
                      compare
                      currentPathName={activePathName}
                    />
                  </GameTooltipBox>
                )}
              >
                <GameIconButton
                  id={`awakening-path-${option}`}
                  aria-label={t(
                    getForgedPathDisplayName(path, value, forgedStats[stat].thresholds),
                  )}
                  aria-pressed={activePathName === path.name}
                  fancyBorder={activePathName === path.name}
                  onClick={() => onSelect(path.name)}
                  sx={{
                    width: '12cqw',
                    height: '12cqw',
                    minWidth: 52,
                    minHeight: 52,
                    ...(activePathName === path.name && {
                      ...buttonSelectedStyles,
                      borderColor: '#ffd159',
                      '&:hover': {
                        ...buttonSelectedStyles,
                        borderColor: '#ffd159',
                      },
                    }),
                  }}
                >
                  <Box
                    component="img"
                    src={path.icon}
                    alt=""
                    sx={{ width: '65%', height: '65%' }}
                  />
                </GameIconButton>
              </GameTooltip>
              <Typography
                component="span"
                sx={{
                  position: triangularLayout ? 'absolute' : 'relative',
                  top: triangularLayout ? 'calc(100% + 16px)' : undefined,
                  mt: triangularLayout ? 0 : 2,
                  textAlign: 'center',
                  pointerEvents: 'none',
                  fontSize: '220%',
                  fontFamily: 'fancyFont',
                  whiteSpace: 'nowrap',
                  width: 'max-content',
                  left: triangularLayout ? '50%' : undefined,
                  transform: triangularLayout ? 'translateX(-50%)' : undefined,
                  color: activePathName === path.name ? '#fff' : 'text.primary',
                  textShadow:
                    activePathName === path.name ? '0 0 6px rgba(255, 209, 89, 0.45)' : 'none',
                }}
              >
                {t(getForgedPathDisplayName(path, value, forgedStats[stat].thresholds))}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </GameDialog>
  );
}
