import { Box, BoxProps } from '@mui/material';
import { CSSProperties, MouseEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { useControllerActions } from '../controller/useControllerActions';
import { t } from '../../util/translation';

interface ArcLayoutProps {
  radius: number;
  angleStart: number;
  arcLength: number;
  children: ReactNode[];
  scrollable?: boolean;
  visibleItemCount?: number;
  scrollbarRadiusOffset?: number;
  scrollbarThickness?: number;
  hitExtend?: number;
}

const SNAP_DURATION_MS = 250;
const FADE_RANGE = 1.0;

const polarToCartesian = (r: number, angleDeg: number): { x: number; y: number } => {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: r * Math.cos(rad), y: r * Math.sin(rad) };
};

const arcPath = (r: number, startAngle: number, endAngle: number): string => {
  const start = polarToCartesian(r, startAngle);
  const end = polarToCartesian(r, endAngle);
  const large = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
  const sweep = endAngle > startAngle ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} ${sweep} ${end.x} ${end.y}`;
};

const annularSectorPath = (
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
): string => {
  const sweep = endAngle > startAngle ? 1 : 0;
  const reverseSweep = sweep === 1 ? 0 : 1;
  const large = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
  const o1 = polarToCartesian(outerR, startAngle);
  const o2 = polarToCartesian(outerR, endAngle);
  const i2 = polarToCartesian(innerR, endAngle);
  const i1 = polarToCartesian(innerR, startAngle);
  return `M ${o1.x} ${o1.y} A ${outerR} ${outerR} 0 ${large} ${sweep} ${o2.x} ${o2.y} L ${i2.x} ${i2.y} A ${innerR} ${innerR} 0 ${large} ${reverseSweep} ${i1.x} ${i1.y} Z`;
};

export const ArcLayout: React.FC<ArcLayoutProps & BoxProps> = ({
  radius,
  angleStart,
  arcLength,
  children,
  scrollable = false,
  visibleItemCount,
  scrollbarRadiusOffset = -28,
  scrollbarThickness = 6,
  hitExtend = 0,
  ...boxProps
}) => {
  const itemCount = children.length;
  const visibleCount = scrollable
    ? Math.max(1, visibleItemCount ?? itemCount)
    : Math.max(1, itemCount);
  const step = itemCount === 0 ? 0 : arcLength / visibleCount;
  const needsScroll = scrollable && itemCount > visibleCount;
  const maxScrollIndex = Math.max(0, itemCount - visibleCount);
  const centerOffset = scrollable && !needsScroll ? (visibleCount - itemCount) / 2 : 0;

  const [scrollIndex, setScrollIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  const isDraggingRef = useRef(false);
  const dragStartAngleRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const originRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const clampScroll = (v: number): number => Math.max(0, Math.min(maxScrollIndex, v));
  useControllerActions(containerRef, {
    leftTrigger:
      needsScroll && scrollIndex > 0
        ? {
            label: t('Previous'),
            run: () => setScrollIndex((previous) => clampScroll(Math.round(previous) - 1)),
          }
        : undefined,
    rightTrigger:
      needsScroll && scrollIndex < maxScrollIndex
        ? {
            label: t('Next'),
            run: () => setScrollIndex((previous) => clampScroll(Math.round(previous) + 1)),
          }
        : undefined,
  });

  const getMouseAngle = (clientX: number, clientY: number): number | null => {
    if (!originRef.current) return null;
    const rect = originRef.current.getBoundingClientRect();
    const dx = clientX - rect.left;
    const dy = clientY - rect.top;
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !needsScroll) return;
    const onWheelNative = (e: globalThis.WheelEvent): void => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY > 0 ? 1 : -1;
      setScrollIndex((prev) => clampScroll(Math.round(prev) + delta));
    };
    el.addEventListener('wheel', onWheelNative, { passive: false });
    return () => el.removeEventListener('wheel', onWheelNative);
  }, [needsScroll, maxScrollIndex]);

  const handleMouseDown = (e: MouseEvent<SVGPathElement>): void => {
    if (!needsScroll) return;
    const a = getMouseAngle(e.clientX, e.clientY);
    if (a == null) return;
    isDraggingRef.current = true;
    setIsInteracting(true);
    dragStartAngleRef.current = a;
    dragStartScrollRef.current = scrollIndex;
    e.preventDefault();
  };

  useEffect(() => {
    if (!isInteracting) return;
    const handleMove = (e: globalThis.MouseEvent): void => {
      if (!isDraggingRef.current || step === 0) return;
      const a = getMouseAngle(e.clientX, e.clientY);
      if (a == null) return;
      let deltaAngle = a - dragStartAngleRef.current;
      while (deltaAngle > 180) deltaAngle -= 360;
      while (deltaAngle < -180) deltaAngle += 360;
      const indexDelta = -deltaAngle / step;
      setScrollIndex(clampScroll(dragStartScrollRef.current + indexDelta));
    };
    const handleUp = (): void => {
      isDraggingRef.current = false;
      setIsInteracting(false);
      setScrollIndex((prev) => clampScroll(Math.round(prev)));
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isInteracting, step, maxScrollIndex]);

  useEffect(() => {
    setScrollIndex((prev) => Math.max(0, Math.min(maxScrollIndex, prev)));
  }, [maxScrollIndex]);

  const calculatePosition = (angle: number): { left: string; top: string } => {
    const rad = (angle * Math.PI) / 180;
    return {
      left: radius * Math.cos(rad) + (scrollable ? 20 : 0) + 'px',
      top: radius * Math.sin(rad) + 'px',
    };
  };

  const containerRotation = -step * scrollIndex;
  const transitionStyle = isInteracting
    ? 'none'
    : `transform ${SNAP_DURATION_MS}ms ease-out, opacity ${SNAP_DURATION_MS}ms ease-out, filter ${SNAP_DURATION_MS}ms ease-out`;

  // SVG overlay: square centered on origin, big enough to fit arrows and a touch band.
  const svgPadding = 60;
  const svgRadius = radius + svgPadding + hitExtend;
  const svgSize = svgRadius * 2;
  const svgStyle: CSSProperties = {
    position: 'absolute',
    left: -svgRadius,
    top: -svgRadius,
    width: svgSize,
    height: svgSize,
    overflow: 'visible',
    pointerEvents: 'none',
  };

  const arcEnd = angleStart + arcLength;
  const scrollbarRadius = radius + scrollbarRadiusOffset;

  let thumbStart = angleStart;
  let thumbEnd = arcEnd;
  if (needsScroll && itemCount > 0) {
    const thumbAngular = arcLength * (visibleCount / itemCount);
    const thumbOffset = (scrollIndex / itemCount) * arcLength;
    thumbStart = angleStart + thumbOffset;
    thumbEnd = thumbStart + thumbAngular;
  }

  const showStartArrow = needsScroll && scrollIndex > 0.01;
  const showEndArrow = needsScroll && scrollIndex < maxScrollIndex - 0.01;

  return (
    <Box {...boxProps} ref={containerRef}>
      <Box
        ref={originRef}
        sx={{
          width: '0',
          height: '0',
          position: 'relative',
          contain: 'layout',
        }}
      >
        {needsScroll && (
          <svg style={svgStyle} viewBox={`${-svgRadius} ${-svgRadius} ${svgSize} ${svgSize}`}>
            <path
              d={annularSectorPath(
                radius - svgPadding * 0.7,
                radius + svgPadding * 0.7 + hitExtend,
                angleStart,
                arcEnd,
              )}
              fill="transparent"
              pointerEvents="all"
              onMouseDown={handleMouseDown}
              style={{
                cursor: isInteracting ? 'grabbing' : 'grab',
              }}
            />
            <path
              d={arcPath(scrollbarRadius, angleStart, arcEnd)}
              stroke="rgba(0,0,0,0.5)"
              strokeWidth={scrollbarThickness + 4}
              fill="none"
              strokeLinecap="round"
              pointerEvents="none"
            />
            <path
              d={arcPath(scrollbarRadius, angleStart, arcEnd)}
              stroke="rgba(255,255,255,0.3)"
              strokeWidth={scrollbarThickness}
              fill="none"
              strokeLinecap="round"
              pointerEvents="none"
            />
            <path
              d={arcPath(scrollbarRadius, thumbStart, thumbEnd)}
              stroke="rgba(255,220,140,0.95)"
              strokeWidth={scrollbarThickness}
              fill="none"
              strokeLinecap="round"
              pointerEvents="none"
              style={{
                filter: 'drop-shadow(0 0 4px rgba(255,200,80,0.8))',
              }}
            />
          </svg>
        )}
        {/* The rotation tracks the drag pointer continuously, so it stays on
            inline `style` (not `sx`) to avoid minting a new emotion class per
            pointer tick. */}
        <Box
          style={{
            transition: isInteracting ? 'none' : `transform ${SNAP_DURATION_MS}ms ease-out`,
            transform: `rotate(${containerRotation}deg)`,
          }}
          sx={{
            width: '0',
            height: '0',
            position: 'relative',
            transformOrigin: '0 0',
          }}
        >
          {children.map((child, i) => {
            const slotOffset = scrollable ? 0.5 + centerOffset : 0;
            const angle = angleStart + step * (i + slotOffset);
            const { left, top } = calculatePosition(angle);

            let opacity = 1;
            let scale = 1;
            let brightness = 1;

            if (needsScroll) {
              const relativePos = i - scrollIndex;
              const upperEdge = visibleCount - 1;

              if (relativePos < 0 || relativePos > upperEdge) {
                const outsideDist = relativePos < 0 ? -relativePos : relativePos - upperEdge;
                if (outsideDist > FADE_RANGE + 1) return null;
                const t = Math.min(1, outsideDist / FADE_RANGE);
                opacity = 1 - t;
                scale = 1 - 0.4 * t;
                brightness = 1 - 0.6 * t;
              }
            }

            return (
              <Box
                key={i}
                id="arcBox"
                aria-hidden={opacity <= 0.01 || undefined}
                // opacity / transform / filter all vary continuously while the
                // arc is dragged, so they live on inline `style`; only the
                // static layout and the transition stay on `sx`.
                style={{
                  top: top,
                  left: left,
                  transformOrigin: scrollable ? '0 0' : undefined,
                  transition: transitionStyle,
                  opacity,
                  transform: scrollable
                    ? `rotate(${-containerRotation}deg) scale(${scale})`
                    : undefined,
                  filter: `brightness(${brightness})`,
                }}
                sx={{
                  position: 'absolute',
                  pointerEvents: 'none',
                }}
              >
                {child}
              </Box>
            );
          })}
        </Box>
        {needsScroll && showStartArrow && (
          <Box
            style={{
              top: calculatePosition(angleStart - step / 2).top,
              left: calculatePosition(angleStart - step / 2).left,
            }}
            sx={{
              position: 'absolute',
              pointerEvents: 'none',
              color: 'rgba(255,220,140,1)',
              fontSize: '32px',
              lineHeight: 1,
              textShadow: '0 0 6px rgba(0,0,0,1), 0 0 3px rgba(0,0,0,1)',
              transform: 'translateX(140px)',
              zIndex: 10,
            }}
          >
            ▲
          </Box>
        )}
        {needsScroll && showEndArrow && (
          <Box
            style={{
              top: calculatePosition(arcEnd + step / 2).top,
              left: calculatePosition(arcEnd + step / 2).left,
            }}
            sx={{
              position: 'absolute',
              pointerEvents: 'none',
              color: 'rgba(255,220,140,1)',
              fontSize: '32px',
              lineHeight: 0.5,
              textShadow: '0 0 6px rgba(0,0,0,1), 0 0 3px rgba(0,0,0,1)',
              transform: 'translate(140px, -100%)',
              zIndex: 10,
            }}
          >
            ▼
          </Box>
        )}
      </Box>
    </Box>
  );
};
