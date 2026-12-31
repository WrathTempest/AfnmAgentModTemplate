import React, { useLayoutEffect, useRef, useState } from 'react';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import plateEdgeImg from '../../assets/ui/plateEdge.png';
import plateMiddleImg from '../../assets/ui/plateMiddle.png';
import { PLATE_H } from './bracketConstants';

/** Tints that recolour the gold plate art to silver/bronze (gold is the art as-is). */
const TIER_TINT: Record<'gold' | 'silver' | 'bronze', string> = {
  gold: '',
  silver: 'grayscale(0.72) brightness(1.16)',
  bronze: 'sepia(0.55) saturate(1.5) hue-rotate(-12deg) brightness(0.94)',
};

interface NameplateProps {
  title: string;
  /** Small line under the title, inside the plate (a round's kind, e.g. "Crafting"). */
  subtitle?: string;
  width: number;
  height?: number;
  /**
   * The height the title and subtitle size themselves against. Defaults to the plate's own
   * height; pass the unstretched height when the plate has been grown to carry `children`,
   * so the text stays its normal size instead of scaling up with the taller banner.
   */
  textHeight?: number;
  tier?: 'gold' | 'silver' | 'bronze';
  style?: React.CSSProperties;
  /** Rendered inside the plate, under the title (a crafting round's judges' board). */
  children?: React.ReactNode;
}

/**
 * A gold banner built from the plate 3-slice art (left cap, stretched middle, mirrored
 * right cap), with a dark recessed interior behind it. The plate always fills the given
 * fixed width: the middle stretches to the space between the caps and the title scales
 * down (never up) to fit inside it, so it never overflows or leaves a gap. All styling is
 * inline so it can be tuned in one place.
 */
export const Nameplate: React.FC<NameplateProps> = ({
  title,
  subtitle,
  width,
  height = PLATE_H,
  textHeight,
  tier,
  style,
  children,
}) => {
  // Caps keep the plate-art aspect (39 wide x 71 tall), sized against the text rather than
  // the box so a plate stretched to carry children keeps slim caps instead of bloating them.
  const th = textHeight ?? height;
  const edgeW = Math.round((39 / 71) * th);
  const tint = tier ? TIER_TINT[tier] : '';
  // The title gives up a little height to the subtitle so the pair still sits inside the
  // plate rather than growing it, which would shift every plate on the board.
  const baseFontSize = Math.round(th * (subtitle ? 0.44 : 0.6));
  const subFontSize = Math.round(th * 0.18);
  const inset = Math.max(2, Math.round(th * 0.05));

  const midRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);

  // Shrink the text to fit the plate. The title stays at its base size (so its measured
  // width is stable and can't oscillate) and is scaled visually via a transform.
  useLayoutEffect(() => {
    const mid = midRef.current;
    const span = titleRef.current;
    if (!mid || !span) return;
    const cs = getComputedStyle(mid);
    const avail = mid.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const natural = span.scrollWidth;
    setScale(natural > avail && natural > 0 ? Math.max(0.4, avail / natural) : 1);
  }, [title, width, height]);

  const cap: React.CSSProperties = {
    flex: '0 0 auto',
    width: edgeW,
    backgroundImage: `url(${safeUrlEncode(plateEdgeImg)})`,
    backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat',
  };

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'stretch',
        width,
        height,
        pointerEvents: 'none',
        ...style,
        filter: `drop-shadow(0 5px 7px rgba(0,0,0,.55))${tint ? ' ' + tint : ''}`,
      }}
    >
      {/* Dark recessed interior seen through the plate frame. */}
      <div
        style={{
          position: 'absolute',
          inset,
          borderRadius: Math.round(height * 0.13),
          background: 'radial-gradient(ellipse at 50% 38%, #3a2c17, #1d150b 82%)',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,.6)',
          zIndex: -1,
        }}
      />

      {/* Left cap */}
      <div style={cap} />

      {/* Stretched middle, holding the title. min-width:0 lets it fill the exact space
          between the caps (flex items default to min-width:auto and would burst the width). */}
      <div
        ref={midRef}
        style={{
          flex: '1 1 auto',
          minWidth: 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          // The plate art carries a thick frame, so the text is kept off the top and bottom
          // edges rather than filling the box and riding over the moulding.
          padding: `${Math.round(th * 0.08)}px 20px`,
          // Underlap the caps by a pixel so subpixel flex rounding never leaves a seam.
          marginLeft: -1,
          marginRight: -1,
          backgroundImage: `url(${safeUrlEncode(plateMiddleImg)})`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <span
          ref={titleRef}
          style={{
            display: 'inline-block',
            fontFamily: 'fancyFont',
            fontSize: baseFontSize,
            lineHeight: 1.1,
            letterSpacing: 3,
            whiteSpace: 'nowrap',
            color: '#f4dc95',
            textShadow: '0 2px 3px rgba(0,0,0,.7), 0 0 10px rgba(120,80,10,.5)',
            transform: `scale(${scale})`,
            transformOrigin: 'center',
          }}
        >
          {title}
        </span>
        {subtitle && (
          <span
            style={{
              display: 'inline-block',
              fontFamily: 'fancyFont',
              fontSize: subFontSize,
              lineHeight: 1.1,
              letterSpacing: 6,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              color: '#c2a165',
              textShadow: '0 1px 2px rgba(0,0,0,.8)',
            }}
          >
            {subtitle}
          </span>
        )}
        {children}
      </div>

      {/* Right cap (mirrored) */}
      <div style={{ ...cap, transform: 'scaleX(-1)' }} />
    </div>
  );
};
