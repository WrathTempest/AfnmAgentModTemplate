import { Box } from '@mui/material';
import React from 'react';

interface ItemUsePipsProps {
  consumedPills: number;
  pillsPerRound: number;
}

export const ItemUsePips: React.FC<ItemUsePipsProps> = ({ consumedPills, pillsPerRound }) => {
  const remaining = pillsPerRound - consumedPills;

  return (
    <Box
      sx={{
        position: "absolute",
        top: -22,
        left: "50%",
        display: "flex",
        alignItems: "center",
        gap: 0.75,
        transform: 'translateX(-50%)',
        px: 1.25,
        py: 0.5,

        background: `
          linear-gradient(
            180deg,
            rgba(30, 25, 20, 0.95) 0%,
            rgba(20, 16, 12, 0.95) 100%
          )
        `,

        borderRadius: '12px',
        border: '2px solid',
        borderColor: 'rgba(180, 150, 80, 0.6)',

        boxShadow: `
          0 2px 6px rgba(0, 0, 0, 0.5),
          inset 0 1px 1px rgba(255, 255, 255, 0.05)
        `,

        whiteSpace: 'nowrap'
      }}>
      {Array.from({ length: pillsPerRound }).map((_, i) => (
        <Box
          key={i}
          sx={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            transition: 'all 0.3s ease',
          }}
          style={{
            background:
              i < remaining
                ? `
                  radial-gradient(
                    circle at 30% 30%,
                    #f4e4bc 0%,
                    #d4af37 40%,
                    #a88520 100%
                  )
                `
                : `
                  radial-gradient(
                    circle at 30% 30%,
                    rgba(60, 50, 40, 0.8) 0%,
                    rgba(40, 35, 30, 0.9) 100%
                  )
                `,
            border:
              i < remaining
                ? '1px solid rgba(244, 228, 188, 0.8)'
                : '1px solid rgba(80, 65, 50, 0.6)',
            boxShadow:
              i < remaining
                ? `
                  0 0 6px rgba(212, 175, 55, 0.7),
                  inset 0 1px 1px rgba(255, 255, 255, 0.4)
                `
                : 'inset 0 1px 2px rgba(0, 0, 0, 0.4)',
          }}
        />
      ))}
    </Box>
  );
};
