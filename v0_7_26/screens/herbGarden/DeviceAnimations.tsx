import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import { DeviceItem } from '../../types/item';

interface DeviceAnimationsProps {
  device: DeviceItem;
  /** Grid position for randomization */
  col: number;
  row: number;
  /** The base z-index for animations (animations will use z+1, z+2, etc.) */
  baseZIndex?: number;
  /** Tile size for positioning adjacent tile flashes */
  tileSize?: number;
  /** Grid gap for positioning adjacent tile flashes */
  gap?: number;
}

// Generate a random corner/edge sequence based on position hash
// Includes all 8 positions: 4 corners + 4 edges
function getCornerSequence(col: number, row: number): Array<{ x: string; y: string }> {
  const positions = [
    { x: '-15%', y: '-15%' }, // top-left corner (0)
    { x: '0', y: '-15%' }, // top edge (1)
    { x: '15%', y: '-15%' }, // top-right corner (2)
    { x: '15%', y: '0' }, // right edge (3)
    { x: '15%', y: '15%' }, // bottom-right corner (4)
    { x: '0', y: '15%' }, // bottom edge (5)
    { x: '-15%', y: '15%' }, // bottom-left corner (6)
    { x: '-15%', y: '0' }, // left edge (7)
  ];

  const seed = col * 73 + row * 37;
  const startIdx = Math.abs(seed % 8);

  return [
    positions[startIdx],
    positions[(startIdx + 4) % 8],
    positions[(startIdx + 2) % 8],
    positions[(startIdx + 6) % 8],
    positions[(startIdx + 1) % 8],
    positions[(startIdx + 5) % 8],
    positions[(startIdx + 3) % 8],
    positions[(startIdx + 7) % 8],
  ];
}

// Generate random animation duration (35-50 seconds)
function getAnimationDuration(col: number, row: number): number {
  const seed = col * 73 + row * 37;
  return 105 + (seed % 16);
}

// Generate random float parameters
function getFloatParams(col: number, row: number): { duration: number; distance: number } {
  const seed = col * 73 + row * 37;
  return {
    duration: 2.5 + (seed % 10) / 10, // 2.5-3.5 seconds
    distance: 4 + (seed % 5), // 4-8px
  };
}

/**
 * Unified device animation component that provides visual effects based on device type:
 * - Harvesters: Gentle floating and movement as if tending
 * - Growth/Yield boosts: Periodic green/blue energy pulses
 * - Condition producers: Periodic golden energy pulses
 */
export const DeviceAnimations: React.FC<DeviceAnimationsProps> = () => {
  return (
    <>
      {/* Growth and yield boost animations removed */}
      {/* Universal soil condition - now handled by ConditionLines component */}
    </>
  );
};

/**
 * Wrapper component for harvester devices that applies the two-layer animation system:
 * - Outer layer: Position movement (visiting corners)
 * - Inner layer: Constant floating animation
 */
interface HarvesterAnimationWrapperProps {
  col: number;
  row: number;
  /** The device icon URL */
  iconSrc: string;
  /** Additional styling for the image */
  additionalImageStyle?: React.CSSProperties;
}

export const HarvesterAnimationWrapper: React.FC<HarvesterAnimationWrapperProps> = ({
  col,
  row,
  iconSrc,
  additionalImageStyle = {},
}) => {
  const cornerSequence = getCornerSequence(col, row);
  const animationDuration = getAnimationDuration(col, row);
  const floatParams = getFloatParams(col, row);

  return (
    <>
      {/* Outer layer: Position movement for harvesters */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'calc(100% - 16px)',
          height: 'calc(100% - 16px)',
          pointerEvents: 'none',
          '@keyframes afnm-deviceanimations-0-animation-0': {
            '0%, 10%': {
              transform: 'var(--afnm-deviceanimations-0-0)',
            },
            '12.5%, 22.5%': {
              transform: 'var(--afnm-deviceanimations-0-1)',
            },
            '25%, 35%': {
              transform: 'var(--afnm-deviceanimations-0-2)',
            },
            '37.5%, 47.5%': {
              transform: 'var(--afnm-deviceanimations-0-3)',
            },
            '50%, 60%': {
              transform: 'var(--afnm-deviceanimations-0-4)',
            },
            '62.5%, 72.5%': {
              transform: 'var(--afnm-deviceanimations-0-5)',
            },
            '75%, 85%': {
              transform: 'var(--afnm-deviceanimations-0-6)',
            },
            '87.5%, 97.5%': {
              transform: 'var(--afnm-deviceanimations-0-7)',
            },
            '100%': {
              transform: 'var(--afnm-deviceanimations-0-8)',
            },
          },
        }}
        style={cssVariableStyle({
          '--afnm-deviceanimations-0-0': `translate(-50%, -50%) translate(${cornerSequence[0].x}, ${cornerSequence[0].y})`,
          '--afnm-deviceanimations-0-1': `translate(-50%, -50%) translate(${cornerSequence[1].x}, ${cornerSequence[1].y})`,
          '--afnm-deviceanimations-0-2': `translate(-50%, -50%) translate(${cornerSequence[2].x}, ${cornerSequence[2].y})`,
          '--afnm-deviceanimations-0-3': `translate(-50%, -50%) translate(${cornerSequence[3].x}, ${cornerSequence[3].y})`,
          '--afnm-deviceanimations-0-4': `translate(-50%, -50%) translate(${cornerSequence[4].x}, ${cornerSequence[4].y})`,
          '--afnm-deviceanimations-0-5': `translate(-50%, -50%) translate(${cornerSequence[5].x}, ${cornerSequence[5].y})`,
          '--afnm-deviceanimations-0-6': `translate(-50%, -50%) translate(${cornerSequence[6].x}, ${cornerSequence[6].y})`,
          '--afnm-deviceanimations-0-7': `translate(-50%, -50%) translate(${cornerSequence[7].x}, ${cornerSequence[7].y})`,
          '--afnm-deviceanimations-0-8': `translate(-50%, -50%) translate(${cornerSequence[0].x}, ${cornerSequence[0].y})`,
          animation: `afnm-deviceanimations-0-animation-0 ${animationDuration}s ease-in-out infinite`,
        })}
      >
        {/* Inner layer: Constant floating animation */}
        <Box
          component="img"
          src={iconSrc}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            '@keyframes afnm-deviceanimations-1-animation-0': {
              '0%, 100%': {
                transform: 'translate(-50%, -50%) translateY(0)',
              },
              '50%': {
                transform: 'var(--afnm-deviceanimations-1-0)',
              },
            },
          }}
          style={cssVariableStyle({
            // Constant floating animation with randomized params
            animation: `afnm-deviceanimations-1-animation-0 ${floatParams.duration}s ease-in-out infinite`,
            ...additionalImageStyle,
            '--afnm-deviceanimations-1-0': `translate(-50%, -50%) translateY(-${floatParams.distance}px)`,
          })}
        />
      </Box>
    </>
  );
};
