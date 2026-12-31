import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { ReactNode } from 'react';
import { Box } from '@mui/material';

interface ScrollIndicatorProps {
  children: ReactNode;
  showScrollbar?: boolean;
}

export const ScrollIndicator: React.FC<ScrollIndicatorProps> = ({
  children,
  showScrollbar = true,
}) => {
  return (
    <Box
      sx={{
        maxHeight: '100%',
        overflowY: 'auto',
        scrollbarGutter: 'stable',
        '&::-webkit-scrollbar': {
          width: 'var(--afnm-scrollindicator-0-0)',
          display: 'var(--afnm-scrollindicator-0-1)',
        },
        '&::-webkit-scrollbar-track': {
          background: 'var(--afnm-scrollindicator-0-2)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'var(--afnm-scrollindicator-0-3)',
          borderRadius: '4px',
          border: 'var(--afnm-scrollindicator-0-4)',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: 'var(--afnm-scrollindicator-0-5)',
        },
      }}
      style={cssVariableStyle({
        '--afnm-scrollindicator-0-0': inlineCssLength(inlineDimension(showScrollbar ? '8px' : 0)),
        '--afnm-scrollindicator-0-1': showScrollbar ? 'block' : 'none',
        '--afnm-scrollindicator-0-2': showScrollbar ? 'rgba(139, 69, 19, 0.3)' : 'transparent',
        '--afnm-scrollindicator-0-3': showScrollbar ? 'rgba(255, 215, 0, 0.8)' : 'transparent',
        '--afnm-scrollindicator-0-4': showScrollbar ? '1px solid rgba(139, 69, 19, 0.5)' : 'none',
        '--afnm-scrollindicator-0-5': showScrollbar ? 'rgba(255, 215, 0, 1)' : 'transparent',
        scrollbarWidth: showScrollbar ? 'thin' : 'none',
        scrollbarColor: showScrollbar ? 'rgba(255, 215, 0, 0.8) rgba(139, 69, 19, 0.3)' : undefined,
      })}
    >
      {children}
    </Box>
  );
};
