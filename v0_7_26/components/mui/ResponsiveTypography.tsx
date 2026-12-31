import { inlineCssLength } from '../../util/inlineStyles';
import { Box, Typography, TypographyProps } from '@mui/material';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

interface ResponsiveTypographyProps extends TypographyProps {
  fontSize?: React.CSSProperties['fontSize'];
  multiline?: boolean;
  // By default the component overlays its parent (position: absolute; inset: 0) and needs the
  // parent to define the box it fits within. Set this when the parent has no height of its own:
  // the component then flows in normal layout and takes its intrinsic height from one line of
  // text at the default font size. Only applies to single-line (non-multiline) usage.
  sizeToContent?: boolean;
}

export const ResponsiveTypography: React.FC<ResponsiveTypographyProps> = ({
  multiline,
  sizeToContent,
  children,
  fontSize: defaultFontSize = '100%',
  sx,
  style,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);

  const defaultSize = parseFloat(defaultFontSize.toString().replace('%', ''));
  const textStyles = sx ? (Array.isArray(sx) ? sx : [sx]) : [];
  const [fontSize, setFontSize] = useState<number>(defaultSize);

  // Signature of the last DOM measurement we acted on. The target font size depends only on
  // the container size and the ghost size (the ghost renders at the fixed default font size),
  // never on the current fontSize state. Skipping unchanged measurements stops the layout
  // effect from re-measuring in response to its own setFontSize, which would loop forever.
  const lastSignature = useRef<string>('');

  const measure = useCallback(() => {
    if (!containerRef.current || !ghostRef.current) return;

    const availW = containerRef.current.clientWidth;
    const availH = containerRef.current.clientHeight;
    // The computed width preserves fractional layout pixels and ignores ancestor transforms.
    // A mastery row can still be scaling into view when its text is first measured.
    const ghostW = multiline
      ? 0
      : Math.ceil(parseFloat(getComputedStyle(ghostRef.current).width));
    const ghostScrollW = ghostRef.current.scrollWidth;
    const ghostH = ghostRef.current.clientHeight;

    const signature = `${availW}x${availH}|${ghostW}|${ghostScrollW}|${ghostH}|${defaultSize}`;
    if (signature === lastSignature.current) return;
    lastSignature.current = signature;

    let next = defaultSize;
    if (multiline) {
      // Ghost is constrained to container width via width: 100%.
      // Check both height (too many lines) and width (a single word wider than the container).
      const overflowsH = ghostH > availH && availH > 0;
      const overflowsW = ghostScrollW > availW && availW > 0;

      if (overflowsH || overflowsW) {
        const scaleH = overflowsH ? availH / ghostH : 1;
        const scaleW = overflowsW ? availW / ghostScrollW : 1;
        const size = Math.floor(Math.min(scaleH, scaleW) * defaultSize);
        if (size > 0) next = size;
      }
    } else {
      // The max-content ghost gives the natural single-line width.
      if (ghostW > availW && availW > 0) {
        next = Math.floor((availW / ghostW) * defaultSize);
      }
    }

    setFontSize(next);
  }, [defaultSize, multiline]);

  // Measure changed text before paint. Size and font changes are observed below.
  // Unrelated combat updates and our own fitted-size update must not force layout.
  useLayoutEffect(measure, [measure, children]);

  useEffect(() => {
    if (!containerRef.current) return;
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(containerRef.current);
    // Loading the game font can change the text width without resizing its container.
    if (ghostRef.current) observer.observe(ghostRef.current);
    return () => observer.disconnect();
  }, [measure]);

  // Flow in normal layout (taking intrinsic height) only when the caller opts in and the text is
  // single-line. Otherwise overlay the parent, which must define the box we fit within.
  const flow = sizeToContent && !multiline;

  return (
    <Box
      ref={containerRef}
      sx={{
        overflow: 'hidden',
      }}
      style={{
        position: flow ? 'relative' : 'absolute',
        width: flow ? '100%' : undefined,
        inset: inlineCssLength(flow ? undefined : 0),
      }}
    >
      {/* Sizer (flow mode only): in-flow, invisible, reserves the height of one line at the
          default font size so the wrapper doesn't collapse when the parent supplies no height.
          Width is clipped to 0 so a long string can't stretch the parent column. It renders as
          a Typography with the same props so its line height matches the displayed text. */}
      {flow && (
        <Typography
          {...props}
          style={style}
          aria-hidden
          sx={[
            { fontSize: defaultFontSize },
            ...textStyles,
            {
              visibility: 'hidden',
              width: 0,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              margin: 0,
            },
          ]}
        >
          {children}
        </Typography>
      )}
      {/* Ghost: invisible, measures the natural text size at the default font size. It wraps a
          Typography with the same props so the measured font (family, weight, spacing) exactly
          matches the displayed text; otherwise the computed scale under-shrinks and the text clips. */}
      <Box
        ref={ghostRef}
        aria-hidden
        sx={{
          position: 'absolute',
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
        style={{
          ...(multiline ? { width: '100%' } : { width: 'max-content' }),
        }}
      >
        <Typography
          {...props}
          style={{
            ...style,
            whiteSpace: multiline ? 'normal' : 'nowrap',
          }}
          sx={[{ fontSize: defaultFontSize }, ...textStyles, { margin: 0 }]}
        >
          {children}
        </Typography>
      </Box>
      {/* Displayed text at the scaled font size */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Typography
          {...props}

          sx={[...(multiline ? [{ whiteSpace: 'normal' }] : []), ...textStyles]}
          style={{
            ...style,
            fontSize: `${fontSize}%`,
          }}
        >
          {children}
        </Typography>
      </Box>
    </Box>
  );
};
