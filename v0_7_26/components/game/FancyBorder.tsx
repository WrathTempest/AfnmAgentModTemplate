import { useTheme } from '@mui/material/styles';
import { Box, Breakpoint } from '@mui/material';
import { BorderType } from '../../types';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';
import Prando from 'prando';
import { BorderCorner, borders, DEFAULT_BORDER_SIZE } from './dialogBorders';
import { DialogTitleBanner } from './DialogTitleBanner';
import { DialogEdgeStrip } from './DialogEdgeStrip';

interface FancyBorderProps {
  borderType: BorderType;
  id: string;
  width?: Breakpoint;
  title?: string;
}

interface CornerConfig {
  corner: BorderCorner;
  rotation: number;
  position: { top?: number; bottom?: number; left?: number; right?: number };
}

const CORNER_CONFIGS: CornerConfig[] = [
  { corner: 'topLeft', rotation: 0, position: { top: 0, left: 0 } },
  { corner: 'topRight', rotation: 90, position: { top: 0, right: 0 } },
  { corner: 'bottomRight', rotation: 180, position: { bottom: 0, right: 0 } },
  { corner: 'bottomLeft', rotation: 270, position: { bottom: 0, left: 0 } },
];

export const FancyBorder: React.FC<FancyBorderProps> = ({ borderType, id, title, width }) => {
  const dynamicStyleTheme = useTheme();

  const borderDetails = borders[borderType];

  // Border styling constants
  const borderSize = borderDetails.borderSize ?? DEFAULT_BORDER_SIZE;
  const borderSizeStr = `${borderSize}px`;
  const borderInset = borderDetails.borderOffset; // Negative value extends outside, positive value goes inside
  const borderInsetStr = `${borderInset}px`;

  // Title styling constants
  const titleOverlap = borderDetails.titleOverlap ?? 30; // How many pixels the title text can overlap into left/right sections
  const titleVerticalOffset = borderDetails.titleYOffset ?? -27; // Adjust vertical position of title bar (negative = up, positive = down)
  const titleTextOffset = borderDetails.titleTextOffset ?? 0; // Additional horizontal padding for title text to prevent overlap with edges
  const titleTextSize = borderDetails.titleTextSize ?? 32; // Font size for title text
  const darkTitle = borderDetails.darkTitle ?? false; // Dark plaque art flips the text light

  const actualEdgeImg = borderDetails.edgeImage;

  const cornerImgs = borderDetails.cornerVariants ?? [borderDetails.cornerImage];
  const fixedCorners = borderDetails.fixedCorners ?? {};
  const rng = new Prando(id);

  return (
    <>
      <Box
        sx={{
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 1,
        }}
        style={{
          width: `calc(100% - ${borderInset * 2}px)`,
          height: `calc(100% - ${borderInset * 2}px)`,
          left: borderInsetStr,
          top: borderInsetStr,
        }}
      >
        {/* Corners */}
        {CORNER_CONFIGS.map(({ corner, rotation, position }) => (
          <Box
            key={`corner-${corner}`}
            component="img"
            src={fixedCorners[corner] ?? cornerImgs[rng.nextInt(0, cornerImgs.length - 1)]}
            sx={{
              position: 'absolute',
            }}
            style={{
              width: borderSizeStr,
              height: borderSizeStr,
              transform: rotation ? `rotate(${rotation}deg)` : undefined,
              ...position,
            }}
          />
        ))}

        {/* Horizontal edges (top and bottom) */}
        {[
          { top: 0, rotation: 90 }, // Top edge
          { bottom: 0, rotation: 270 }, // Bottom edge
        ].map((edgeConfig, edgeIndex) => (
          <Box
            key={`h-edge-${edgeIndex}`}
            sx={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'row',
              overflow: 'hidden',
              ...edgeConfig,
            }}
            style={{
              left: `calc(${borderSizeStr} - 1px)`,
              width: `calc(100% - ${borderSize * 2}px + 2px)`,
              height: borderSizeStr,
            }}
          >
            <DialogEdgeStrip
              edgeImage={actualEdgeImg}
              borderSize={borderSize}
              rotation={edgeConfig.rotation}
            />
          </Box>
        ))}

        {/* Vertical edges (left and right) */}
        {[
          { left: 0, rotation: 0 }, // Left edge
          { right: 0, rotation: 180 }, // Right edge
        ].map((edgeConfig, i) => (
          <Box
            key={`v-edge-${i}`}
            sx={{
              position: 'absolute',
              backgroundRepeat: 'repeat-y',
              backgroundPosition: '0 0',
              ...edgeConfig,
            }}
            style={{
              top: `calc(${borderSizeStr} - 1px)`,
              bottom: `calc(${borderSizeStr} - 1px)`,
              width: borderSizeStr,
              height: `calc(100% - ${borderSize * 2}px + 2px)`,
              backgroundImage: `url(${safeUrlEncode(actualEdgeImg)})`,
              backgroundSize: `${borderSizeStr} ${borderSizeStr}`,
              transform: edgeConfig.rotation ? `rotate(${edgeConfig.rotation}deg)` : undefined,
            }}
          />
        ))}
      </Box>

      {title && (
        <DialogTitleBanner
          borderType={borderType}
          width={width}
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%) scaleY(0.8)',
            zIndex: 2,
          }}
          style={{
            top: `calc(${borderInsetStr} + ${titleVerticalOffset}px)`,
          }}
        >
          <Box
            component="span"
            id={`${id}-title`}
            sx={(_theme) => ({
              fontFamily: 'fancyFont',
              position: 'relative',
              zIndex: 3, // Render above left/right images
              userSelect: 'none',
              letterSpacing: '2px', // Adjust padding to account for overlap
              whiteSpace: 'nowrap',
            })}
            style={{
              fontSize: `${titleTextSize}px`,
              // Dark title art takes the dark theme's warm beige body text (the art stays
              // dark in both themes); the golden plaques keep the dark brown text.
              color: darkTitle
                ? '#e8d4a0'
                : dynamicStyleTheme.palette.mode === 'dark'
                  ? '#4a3a1a'
                  : '#3e2723',
              textShadow: darkTitle
                ? '1px 1px 2px rgba(0, 0, 0, 0.9)'
                : '1px 1px 1px rgba(255, 255, 255, 0.8)',
              padding: `8px ${24 - titleOverlap}px`,
              transform: `scaleY(1.25) translateY(${titleTextOffset}px)`,
            }}
          >
            {t(title)}
          </Box>
        </DialogTitleBanner>
      )}
    </>
  );
};
