import { ExpeditionTilePoint, ExpeditionTiles } from '../../types/expedition';
import { Point, SoundEffectName } from '../../types';
import { Handle, NodeProps, Position } from 'reactflow';
import { JSX } from '@emotion/react/jsx-runtime';
import { Box, Divider, styled, Typography, useTheme } from '@mui/material';
import { t } from '../../util/translation';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { getBarColor } from './mixRgbValues';

// Tile popups overlay the dark expedition map, so text needs a strong outline
// to remain legible regardless of the underlying tile icon colour. The previous
// hard-coded `#000` outline was tuned for dark mode but produced muddy glyphs
// against the light parchment tooltip surface.
const textOutlineShadow = (color: string) =>
  `-1px 1px 0 ${color}, 1px 1px 0 ${color}, 1px -1px 0 ${color}, -1px -1px 0 ${color}`;

const PulsingDot = styled(Box)(() => ({
  position: 'fixed',
  border: '4px solid gold',
  borderRadius: '50%',
  content: '""',
  pointerEvents: 'none',
  animation: 'expand 1.2s infinite ease-in-out',
  '@keyframes expand': {
    '0%': {
      transform: 'scale3d(3.5,3.5,1)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale3d(0.8,0.8,1)',
      opacity: 0,
    },
  },
}));

export interface TileNodeProps {
  tilePoint: ExpeditionTilePoint;
  tile: ExpeditionTiles | undefined;
  key: string;
  truePoint: Point;
  explored: boolean;
  controllerDefault?: boolean;
  instability: number;
  onClick: () => void;
  showTutorial: boolean;
  playSfx: (sfx: SoundEffectName) => void;
}

export function TileNode({ data }: NodeProps<TileNodeProps>): JSX.Element {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  // In dark mode a black outline keeps text legible on the dim map and the
  // dark tooltip surface. In light mode a dark-brown outline matches the
  // tooltip's parchment background without producing the muddy black halo the
  // previous hard-coded `#000` outline left on light-themed tiles.
  const outlineColor = isDark ? '#000' : '#3e2723';
  const outlineShadow = textOutlineShadow(outlineColor);

  const getIcon = () => {
    if (data.tile?.icon) {
      return (
        <Box
          style={{
            background: data.explored ? 'rgba(0, 0, 0, 0.85)' : 'rgba(230, 217, 217, 0.2)',
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        >
          <Box
            style={{
              boxShadow: `0 0 18px 7px ${getBarColor(data.instability)}`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
            }}
          ></Box>
          <Box
            component="img"
            src={data.tile?.icon}
            aria-hidden="true"
            style={{
              filter: data.explored ? 'grayscale(85%) brightness(65%)' : undefined,
              opacity: data.explored ? 0.8 : undefined,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              objectFit: 'contain',
            }}
          />
          <Box
            style={{
              border: `3px double ${getBarColor(data.instability * 0.9)}`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              opacity: 0.8,
            }}
          ></Box>
        </Box>
      );
    } else {
      return (
        <Box
          aria-label={t('Unknown chamber')}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Typography
            sx={{
              color: 'white',
              textAlign: 'center',
              fontSize: '300%',
              fontFamily: 'unknown',
            }}
          >
            {t('?')}
          </Typography>
        </Box>
      );
    }
  };

  return (
    <Box
      onClick={data.onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          data.onClick();
        }
      }}
      className="nodrag"
      tabIndex={data.explored ? -1 : 0}
      role="button"
      data-controller-default={data.controllerDefault ? 'true' : undefined}
      data-controller-key={data.key}
      aria-label={data.explored ? undefined : t('{name}', { name: data.tilePoint.name })}
      aria-hidden={data.explored ? 'true' : 'false'}
      sx={{
        position: 'relative',
        pointerEvents: 'all',
      }}
      style={{
        cursor: data.explored ? undefined : 'pointer',
      }}
    >
      {data.showTutorial && (
        <PulsingDot
          aria-hidden="true"
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
          }}
        />
      )}
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Box role="tooltip">
              <Typography
                style={{
                  textShadow: outlineShadow,
                }}
                sx={{
                  fontSize: '150%',
                  fontWeight: 600,
                  textAlign: 'center',
                  mb: 1,
                }}
              >
                {t('{name}', {
                  name: data.tilePoint.name ? data.tilePoint.name : t('???', {}, 'unknown'),
                })}
              </Typography>
              <Divider />
              {data.explored ? (
                <>
                  <Typography
                    style={{
                      textShadow: outlineShadow,
                      color: isDark ? 'green' : '#1b6c43',
                    }}
                    sx={{
                      m: 1,
                      textAlign: 'center',
                      fontSize: '120%',
                    }}
                  >
                    {t('Location fully explored')}
                  </Typography>
                  <Divider />
                  <Typography
                    style={{
                      textShadow: outlineShadow,
                    }}
                    sx={{
                      mt: 0.5,
                    }}
                  >
                    {data.tile?.description
                      ? t(data.tile?.description)
                      : t('Error reading tile description')}
                  </Typography>
                </>
              ) : (
                <>
                  <Typography
                    style={{
                      textShadow: outlineShadow,
                    }}
                    sx={{
                      mt: 0.5,
                    }}
                  >
                    {data.tile?.description
                      ? t(data.tile?.description)
                      : t('Error reading tile description')}
                  </Typography>
                </>
              )}
            </Box>
          </GameTooltipBox>
        )}
      >
        <Box
          className="nodrag"
          sx={{
            width: '512px',
            height: '512px',
            position: 'relative',
            '&:hover': {
              //need some sort of glow, maybe based on rarity?
            },
          }}
          onMouseEnter={() => data.playSfx('Hover')}
          aria-hidden="true"
        >
          {getIcon()}
        </Box>
      </GameTooltip>

      <Handle type="source" position={Position.Top} style={{ visibility: 'hidden' }} />
      <Handle type="target" position={Position.Top} style={{ visibility: 'hidden' }} />
    </Box>
  );
}
