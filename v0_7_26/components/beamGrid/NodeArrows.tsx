import React from 'react';
import { Box, SxProps, Theme, Typography } from '@mui/material';
import { North, South, East, West } from '@mui/icons-material';
import { t } from '../../util/translation';

export interface NodeArrowsProps {
  inputs?: {
    left?: number;
    right?: number;
    bottom?: number;
    top?: number;
  };
  output?: {
    mode: 'flat' | 'multiply' | 'add';
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
  rotation: number;
  hiddenArrowDirections?: Set<string>;
  /** Whether the parent node is currently activated by the simulation. */
  activated: boolean;
  /** Whether the parent node is currently lifted (in the player's hand). */
  lifted: boolean;
  /** When provided, opt in to dim/scale-down treatment for un-hovered, un-activated nodes. */
  hovered?: boolean;
}

const renderOutputValue = (mode: 'flat' | 'multiply' | 'add', value: number) => {
  if (mode === 'flat') return value;
  if (mode === 'multiply') return t('x{value}', { value });
  return value > 0 ? t('+{value}', { value }) : String(value);
};

const pulseAnimation = {
  animation: 'shardPulse 2s infinite',
  '@keyframes shardPulse': {
    '0%': { transform: 'scale(1)', opacity: 1 },
    '50%': { transform: 'scale(1.05)', opacity: 0.8 },
    '100%': { transform: 'scale(1)', opacity: 1 },
  },
};

const iconWrapperSx: SxProps<Theme> = {
  position: 'relative',
  width: 24,
  height: 24,
  flexShrink: 0,
};

export const NodeArrows: React.FC<NodeArrowsProps> = ({
  inputs,
  output,
  rotation,
  hiddenArrowDirections,
  activated,
  lifted,
  hovered,
}) => {
  // Counter-rotate text so input/output numbers always read upright even when
  // the parent node is rotated. Inline style, not sx: held rotation
  // accumulates unbounded and emotion would mint a class per distinct value.
  const counterRotateStyle: React.CSSProperties = {
    transform: `rotate(${-rotation * 90}deg)`,
  };

  const arrowsDimmed = hovered !== undefined && !activated && !lifted && !hovered;
  const dimStyle: React.CSSProperties = arrowsDimmed
    ? { opacity: 0.25, scale: '0.55', transition: 'opacity 0.2s, scale 0.2s' }
    : { opacity: 1, scale: '1', transition: 'opacity 0.2s, scale 0.2s' };

  return (
    <>
      {/* Input bottom: flow enters from below; North arrow tip closest to node. */}
      {inputs?.bottom && !hiddenArrowDirections?.has('bottom') && (
        <Box
          sx={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <North
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(4px)' }}
            />
            <North
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(2px)' }}
            />
            <North sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta' }} />
          </Box>
          {inputs.bottom > 0 && (
            <Typography
              style={counterRotateStyle}
              sx={{
                fontSize: '150%',
                color: 'white',
                fontFamily: 'fancyFont',
                lineHeight: 1,
                textShadow:
                  '-1px 1px 0 magenta, 1px 1px 0 magenta, 1px -1px 0 magenta, -1px -1px 0 magenta',
                transition: 'transform 0.2s',
              }}
            >
              {inputs.bottom}
            </Typography>
          )}
        </Box>
      )}
      {/* Input left */}
      {inputs?.left && !hiddenArrowDirections?.has('left') && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            right: '100%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          {inputs.left > 0 && (
            <Typography
              style={counterRotateStyle}
              sx={{
                fontSize: '150%',
                color: 'white',
                fontFamily: 'fancyFont',
                lineHeight: 1,
                textShadow:
                  '-1px 1px 0 magenta, 1px 1px 0 magenta, 1px -1px 0 magenta, -1px -1px 0 magenta',
                transition: 'transform 0.2s',
              }}
            >
              {inputs.left}
            </Typography>
          )}
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <East
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(4px)' }}
            />
            <East
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(2px)' }}
            />
            <East sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta' }} />
          </Box>
        </Box>
      )}
      {/* Input right */}
      {inputs?.right && !hiddenArrowDirections?.has('right') && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '100%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <West
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(4px)' }}
            />
            <West
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(2px)' }}
            />
            <West sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta' }} />
          </Box>
          {inputs.right > 0 && (
            <Typography
              style={counterRotateStyle}
              sx={{
                fontSize: '150%',
                color: 'white',
                fontFamily: 'fancyFont',
                lineHeight: 1,
                textShadow:
                  '-1px 1px 0 magenta, 1px 1px 0 magenta, 1px -1px 0 magenta, -1px -1px 0 magenta',
                transition: 'transform 0.2s',
              }}
            >
              {inputs.right}
            </Typography>
          )}
        </Box>
      )}
      {/* Input top */}
      {inputs?.top && !hiddenArrowDirections?.has('top') && (
        <Box
          sx={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          {inputs.top > 0 && (
            <Typography
              style={counterRotateStyle}
              sx={{
                fontSize: '150%',
                color: 'white',
                fontFamily: 'fancyFont',
                lineHeight: 1,
                textShadow:
                  '-1px 1px 0 magenta, 1px 1px 0 magenta, 1px -1px 0 magenta, -1px -1px 0 magenta',
                transition: 'transform 0.2s',
              }}
            >
              {inputs.top}
            </Typography>
          )}
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <South
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(4px)' }}
            />
            <South
              sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta', filter: 'blur(2px)' }}
            />
            <South sx={{ position: 'absolute', top: 0, left: 0, color: 'magenta' }} />
          </Box>
        </Box>
      )}
      {/* Output left */}
      {(output?.left ?? 0) !== 0 && !hiddenArrowDirections?.has('left') && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            right: '100%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          <Typography
            style={counterRotateStyle}
            sx={{
              fontSize: '150%',
              color: 'white',
              fontFamily: 'fancyFont',
              lineHeight: 1,
              textShadow: '-1px 1px 0 cyan, 1px 1px 0 cyan, 1px -1px 0 cyan, -1px -1px 0 cyan',
              transition: 'transform 0.2s',
            }}
          >
            {renderOutputValue(output!.mode, output!.left)}
          </Typography>
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <West
              sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan', filter: 'blur(2px)' }}
            />
            <West sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan' }} />
          </Box>
        </Box>
      )}
      {/* Output top */}
      {(output?.top ?? 0) !== 0 && !hiddenArrowDirections?.has('top') && (
        <Box
          sx={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          <Typography
            style={counterRotateStyle}
            sx={{
              fontSize: '150%',
              color: 'white',
              fontFamily: 'fancyFont',
              lineHeight: 1,
              textShadow: '-1px 1px 0 cyan, 1px 1px 0 cyan, 1px -1px 0 cyan, -1px -1px 0 cyan',
              transition: 'transform 0.2s',
            }}
          >
            {renderOutputValue(output!.mode, output!.top)}
          </Typography>
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <North
              sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan', filter: 'blur(2px)' }}
            />
            <North sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan' }} />
          </Box>
        </Box>
      )}
      {/* Output right */}
      {(output?.right ?? 0) !== 0 && !hiddenArrowDirections?.has('right') && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '100%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <East
              sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan', filter: 'blur(2px)' }}
            />
            <East sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan' }} />
          </Box>
          <Typography
            style={counterRotateStyle}
            sx={{
              fontSize: '150%',
              color: 'white',
              fontFamily: 'fancyFont',
              lineHeight: 1,
              textShadow: '-1px 1px 0 cyan, 1px 1px 0 cyan, 1px -1px 0 cyan, -1px -1px 0 cyan',
              transition: 'transform 0.2s',
            }}
          >
            {renderOutputValue(output!.mode, output!.right)}
          </Typography>
        </Box>
      )}
      {/* Output bottom */}
      {(output?.bottom ?? 0) !== 0 && !hiddenArrowDirections?.has('bottom') && (
        <Box
          sx={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
          style={{
            ...dimStyle,
          }}
        >
          <Box sx={{ ...iconWrapperSx, ...pulseAnimation }}>
            <South
              sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan', filter: 'blur(2px)' }}
            />
            <South sx={{ position: 'absolute', top: 0, left: 0, color: 'cyan' }} />
          </Box>
          <Typography
            style={counterRotateStyle}
            sx={{
              fontSize: '150%',
              color: 'white',
              fontFamily: 'fancyFont',
              lineHeight: 1,
              textShadow: '-1px 1px 0 cyan, 1px 1px 0 cyan, 1px -1px 0 cyan, -1px -1px 0 cyan',
              transition: 'transform 0.2s',
            }}
          >
            {renderOutputValue(output!.mode, output!.bottom)}
          </Typography>
        </Box>
      )}
    </>
  );
};
