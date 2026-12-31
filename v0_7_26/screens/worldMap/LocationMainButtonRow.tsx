import { Box } from '@mui/material';
import React, { ReactNode, useLayoutEffect, useRef } from 'react';

interface LocationMainButtonRowProps {
  buttons: ReactNode[];
}

const LOCATION_MAIN_BUTTON_MAX_WIDTH = 390;
// Keep the usual two-button row comfortably sized beneath the 500px location graphic.
const LOCATION_MAIN_BUTTON_MIN_WIDTH = 240;

export const LocationMainButtonRow: React.FC<LocationMainButtonRowProps> = ({ buttons }) => {
  const wrapperRefs = useRef<Array<HTMLDivElement | null>>([]);

  useLayoutEffect(() => {
    const elements = wrapperRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (elements.length === 0) return;

    // Clear the previous measurements before reading scrollWidth. This allows the row to shrink
    // again when its buttons or labels change.
    elements.forEach((el) => {
      el.style.width = '';
      el.style.minWidth = '';
      el.style.maxWidth = '';
    });

    const widths = elements.map((el) => el.scrollWidth);
    const maxWidth = Math.min(
      Math.max(Math.max(...widths), LOCATION_MAIN_BUTTON_MIN_WIDTH),
      LOCATION_MAIN_BUTTON_MAX_WIDTH,
    );
    elements.forEach((el) => {
      el.style.width = `${maxWidth}px`;
      el.style.minWidth = `${maxWidth}px`;
      el.style.maxWidth = `${LOCATION_MAIN_BUTTON_MAX_WIDTH}px`;
    });
  }, [buttons]);

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        justifyContent: 'center',
        '& > * > *': { width: '100%' },
        '& button': { width: '100%', height: '60px' },
      }}
    >
      {buttons.map((button, i) => (
        <Box
          key={i}
          ref={(el: HTMLDivElement | null) => {
            wrapperRefs.current[i] = el;
          }}
          sx={{
            display: 'flex',
            justifyContent: 'center',
            '& > *': { width: '100%' },
          }}
        >
          {button}
        </Box>
      ))}
    </Box>
  );
};
