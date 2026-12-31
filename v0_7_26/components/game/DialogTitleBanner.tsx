import { Box, Breakpoint, SxProps, Theme } from '@mui/material';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { BorderType } from '../../types';
import { borders, DEFAULT_TITLE_OVERLAP } from './dialogBorders';

interface DialogTitleBannerProps {
  borderType?: BorderType;
  /** Small breakpoints swap in the narrower left/right cap art. */
  width?: Breakpoint;
  /** Centred content the banner frames: the dialog title text, or any element. */
  children: React.ReactNode;
  /**
   * Optional fixed cap height (px). Overrides the border type's titleSize. Omit to use
   * that, or the art's natural height when the border type sets no size either.
   */
  height?: number;
  /**
   * How many px the caps slide inward over the centre. Overrides the border type's
   * default. Larger values tuck the caps' golden panel behind the content so only the
   * outer wood scrollwork shows.
   */
  overlap?: number;
  /**
   * Optional visible width (px) of each cap. When set, each cap is cropped to this width
   * from its OUTER edge, cutting off the inner golden panel so only the wood scrollwork
   * shows. Requires `height`. Omit to show the whole cap.
   */
  crop?: number;
  /** Extra styles for the outer flex row (positioning, transforms). */
  sx?: SxProps<Theme>;
  style?: React.CSSProperties;
}

/**
 * The ornate three-slice title banner (left cap + tiled centre + right cap) used at the
 * top of every dialog. Extracted so the same plaque can frame other content, such as
 * the tournament fight button. The centre stretches to fit whatever `children` it wraps.
 */
export const DialogTitleBanner: React.FC<DialogTitleBannerProps> = ({
  borderType = 'wood',
  width,
  children,
  height,
  overlap,
  crop,
  sx,
  style,
}) => {
  const details = borders[borderType];
  const titleOverlap = overlap ?? details.titleOverlap ?? DEFAULT_TITLE_OVERLAP;
  const capHeight = height ?? details.titleSize;
  const small = width === 'sm' || width === 'xs';
  const leftImg = small ? details.titleLeftSmallImage : details.titleLeftImage;
  const rightImg = small ? details.titleRightSmallImage : details.titleRightImage;
  const centerImg = details.titleCenterImage;

  const capSx: React.CSSProperties = {
    width: 'auto',
    height: capHeight ? `${capHeight}px` : 'auto',
    flexShrink: 0,
    display: 'block',
    position: 'relative',
    zIndex: 2, // Render above the tiled centre
  };

  const renderCap = (src: string, side: 'left' | 'right') => {
    const margin =
      side === 'left'
        ? { marginRight: `-${titleOverlap}px` }
        : { marginLeft: `-${titleOverlap}px` };
    // Uncropped (or no height to crop against): render the whole cap image.
    if (crop == null || capHeight == null) {
      return (
        <Box
          component="img"
          src={src}
          style={{
            ...capSx,
            ...margin,
          }}
        />
      );
    }
    // Cropped: a fixed-width window that keeps the cap's OUTER edge (the wood scrollwork)
    // and clips the inner golden panel away.
    return (
      <Box
        sx={{
          position: 'relative',
          flexShrink: 0,
          overflow: 'hidden',
          zIndex: 2,
        }}
        style={{
          width: `${crop}px`,
          height: `${capHeight}px`,
          ...margin,
        }}
      >
        <Box
          component="img"
          src={src}
          sx={{
            position: 'absolute',
            top: 0,
            width: 'auto',
            display: 'block',
          }}
          style={{
            height: `${capHeight}px`,
            ...(side === 'left' ? { left: 0 } : { right: 0 }),
          }}
        />
      </Box>
    );
  };

  return (
    <Box
      style={style}
      sx={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'stretch',
        pointerEvents: 'none',
        ...sx,
      }}
    >
      {/* Left cap */}
      {renderCap(leftImg, 'left')}

      {/* Centre: tiled background with the framed content on top */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
        style={{
          minWidth: `${Math.max(0, 150 - titleOverlap * 2)}px`,
        }}
      >
        {/* Tiled background, extended under the cap overlaps */}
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
            backgroundImage: `url(${safeUrlEncode(centerImg)})`,
          }}
        />
        {children}
      </Box>

      {/* Right cap */}
      {renderCap(rightImg, 'right')}
    </Box>
  );
};
