import { Box } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { getDifferentGlitchSymbol } from './glitchTextUtils';

interface GlitchTextProps {
  text: string;
}

const MIN_REST_MS = 900;
const REST_VARIANCE_MS = 1800;
const MIN_FRAME_MS = 90;
const FRAME_VARIANCE_MS = 100;

export const GlitchText: React.FC<GlitchTextProps> = ({ text }) => {
  const initialSymbols = [...text];
  const [symbols, setSymbols] = useState(initialSymbols);
  const symbolsRef = useRef(initialSymbols);
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  useEffect(() => {
    const resetSymbols = [...text];
    symbolsRef.current = resetSymbols;
    setSymbols(resetSymbols);
    setActiveIndex(undefined);
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduceMotion || resetSymbols.length === 0) return;

    let cancelled = false;
    let timer: number | undefined;

    function scheduleBurst() {
      const rest = MIN_REST_MS + Math.random() * REST_VARIANCE_MS;
      timer = window.setTimeout(runBurst, rest);
    }

    function runBurst() {
      if (cancelled) return;

      const index = Math.floor(Math.random() * symbolsRef.current.length);
      const frameCount = 2 + Math.floor(Math.random() * 3);
      let frame = 0;

      const advanceFrame = () => {
        if (cancelled) return;

        const nextSymbols = [...symbolsRef.current];
        nextSymbols[index] = getDifferentGlitchSymbol(nextSymbols[index]);
        symbolsRef.current = nextSymbols;
        setSymbols(nextSymbols);
        setActiveIndex(index);
        frame += 1;

        if (frame < frameCount) {
          timer = window.setTimeout(advanceFrame, MIN_FRAME_MS + Math.random() * FRAME_VARIANCE_MS);
          return;
        }

        timer = window.setTimeout(
          () => {
            if (cancelled) return;
            setActiveIndex(undefined);
            scheduleBurst();
          },
          MIN_FRAME_MS + Math.random() * FRAME_VARIANCE_MS,
        );
      };

      advanceFrame();
    }

    runBurst();

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [text]);

  return (
    <Box component="span" aria-label="corrupted text" sx={{ whiteSpace: 'nowrap' }}>
      <Box component="span" aria-hidden="true" sx={{ lineHeight: 'inherit' }}>
        {symbols.map((symbol, index) => (
          <Box
            component="span"
            key={index}
            sx={{
              position: 'relative',
              display: 'inline-block',
              verticalAlign: 'baseline',
              lineHeight: 'inherit',
            }}
          >
            <Box component="span" sx={{ visibility: 'hidden' }}>
              {text[index]}
            </Box>
            <Box
              component="span"
              sx={{
                position: 'absolute',
                top: 0,
                left: '50%',
                lineHeight: 'inherit',
                transform: 'translateX(-50%)',
                '@keyframes glitchSymbolPulse': {
                  from: { color: '#72ef9a' },
                  to: { color: '#ffd45c' },
                },
              }}
              style={{
                color: activeIndex === index ? '#ffd45c' : 'inherit',
                textShadow:
                  activeIndex === index
                    ? '0 0 2px rgba(96, 255, 139, 0.9), 0 0 4px rgba(255, 202, 74, 0.7)'
                    : 'inherit',
                animation:
                  activeIndex === index
                    ? 'glitchSymbolPulse 220ms ease-in-out infinite alternate'
                    : 'none',
              }}
            >
              {symbol}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
