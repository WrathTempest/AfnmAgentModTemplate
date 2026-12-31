import { useTheme } from '@mui/material/styles';
import { Box } from '@mui/material';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';

// Import border images from GameDialog
import cornerImg from '../../assets/ui/corner.png';
import edgeImg from '../../assets/ui/edge.png';
import titleLeftImg from '../../assets/ui/dialogTitleLeft.png';
import titleRightImg from '../../assets/ui/dialogTitleRight.png';
import titleCenterImg from '../../assets/ui/dialogTitleCenter.png';

// Border styling constants (matching GameDialog)
const borderSize = 128;
const borderSizeStr = `${borderSize}px`;
const borderInset = 20; // Padding from screen edge

// Title styling constants
const titleOverlap = 30; // How many pixels the title text can overlap into left/right sections
const titleVerticalOffset = -27; // Adjust vertical position of title bar

export const TrainingGroundBorder: React.FC = () => {
  const inlineStyleTheme = useTheme();

  return (
    <Box
      sx={{
        position: 'absolute',
        pointerEvents: 'none',
        zIndex: 1,
      }}
      style={{
        top: `${borderInset + 20}px`,
        left: `${borderInset}px`,
        right: `${borderInset}px`,
        bottom: `${borderInset}px`,
      }}
    >
      {/* Corners - only top corners */}
      {[
        { top: 0, left: 0, rotation: 0 }, // Top-left
        { top: 0, right: 0, rotation: 90 }, // Top-right
      ].map((cornerConfig, i) => (
        <Box
          key={`corner-${i}`}
          component="img"
          src={cornerImg}
          sx={{
            position: 'absolute',
            ...cornerConfig,
          }}
          style={{
            width: borderSizeStr,
            height: borderSizeStr,
            transform: cornerConfig.rotation ? `rotate(${cornerConfig.rotation}deg)` : undefined,
          }}
        />
      ))}

      {/* Horizontal edge (top only) */}
      {[
        { top: 0, rotation: 90 }, // Top edge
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
          {Array.from({ length: 20 }).map((_, i) => (
            <Box
              key={`h-edge-${edgeIndex}-${i}`}
              component="img"
              src={edgeImg}
              sx={{
                flexShrink: 0,
              }}
              style={{
                width: borderSizeStr,
                height: borderSizeStr,
                marginLeft: inlineStyleTheme.spacing(i > 0 ? '-1px' : 0),
                transform: `rotate(${edgeConfig.rotation}deg)`,
              }}
            />
          ))}
        </Box>
      ))}

      {/* Vertical edges (left and right) - extend to bottom */}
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
            bottom: `-${borderInset + 20}px`,
            width: borderSizeStr,
            height: `calc(100vh - ${borderInset + 20}px - ${borderSize}px + 1px)`,
            backgroundImage: `url(${safeUrlEncode(edgeImg)})`,
            backgroundSize: `${borderSizeStr} ${borderSizeStr}`,
            transform: edgeConfig.rotation ? `rotate(${edgeConfig.rotation}deg)` : undefined,
          }}
        />
      ))}
    </Box>
  );
};

export const TrainingGroundTitle: React.FC = () => {
  return (
    <Box
      sx={{
        position: 'absolute', // Adjust for border padding
        left: '50%',
        transform: 'translateX(-50%) scaleY(0.8)',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'stretch',
        pointerEvents: 'none',
        zIndex: 2,
      }}
      style={{
        top: `calc(${borderInset + 20}px + ${titleVerticalOffset}px)`,
      }}
    >
      {/* Title left */}
      <Box
        component="img"
        src={titleLeftImg}
        sx={{
          width: 'auto',
          height: 'auto',
          flexShrink: 0,
          display: 'block',
          position: 'relative',
          zIndex: 2,
        }}
        style={{
          marginRight: `-${titleOverlap}px`,
        }}
      />

      {/* Title center with text */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
        style={{
          minWidth: `${150 - titleOverlap * 2}px`,
        }}
      >
        {/* Tiled background */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            zIndex: 1,
            backgroundRepeat: 'repeat-x',
            backgroundSize: 'auto 100%',
            backgroundPosition: 'left center',
            transform: 'scaleX(-1)',
          }}
          style={{
            left: `-${titleOverlap}px`,
            right: `-${titleOverlap}px`,
            backgroundImage: `url(${safeUrlEncode(titleCenterImg)})`,
          }}
        />

        {/* Title text */}
        <Box
          component="span"
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '32px',
            color: '#4a3a1a',
            textShadow: '1px 1px 1px rgba(255, 255, 255, 0.8)',
            position: 'relative',
            zIndex: 3,
            userSelect: 'none',
            letterSpacing: '2px',
            whiteSpace: 'nowrap',
            transform: 'scaleY(1.25)',
          }}
          style={{
            padding: `8px ${24 - titleOverlap}px`,
          }}
        >
          {t('Training Ground', undefined, 'location')}
        </Box>
      </Box>

      {/* Title right */}
      <Box
        component="img"
        src={titleRightImg}
        sx={{
          width: 'auto',
          height: 'auto',
          flexShrink: 0,
          display: 'block',
          position: 'relative',
          zIndex: 2,
        }}
        style={{
          marginLeft: `-${titleOverlap}px`,
        }}
      />
    </Box>
  );
};

// Export layout constants for use in main component
export const BORDER_SIZE = 128;
export const BORDER_INSET = 20;
