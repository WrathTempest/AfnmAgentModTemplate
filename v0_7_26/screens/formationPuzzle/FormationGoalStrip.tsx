import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { FormationNode } from '../../types/formation';
import {
  FORMATION_BRONZE,
  FORMATION_CARVE,
  FORMATION_GOLD,
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
  FORMATION_VERMILLION,
  FORMATION_VERMILLION_DEEP,
} from './FormationParchment';
import { FormationSymbol } from './FormationSymbol';

export interface AggregatedGoalEntry {
  glyph: FormationNode;
  requiredPower: number;
  exact: boolean;
  received: number;
  met: boolean;
}

interface FormationGoalStripProps {
  entries: AggregatedGoalEntry[];
}

export const FormationGoalStrip: React.FC<FormationGoalStripProps> = ({ entries }) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 48,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 200,
        pointerEvents: 'none',
      }}
    >
      <Stack
        direction="row"
        sx={{
          gap: 3,
          alignItems: 'flex-start',
        }}
      >
        {entries.map((e, i) => {
          const met = e.met;
          const accent = met ? FORMATION_GOLD : FORMATION_VERMILLION;
          const op = e.exact ? '=' : '≥';
          return (
            <Box
              key={i}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              {/* hanging chain link */}
              <Box
                sx={{
                  width: 6,
                  height: 14,
                  borderRadius: '3px',
                }}
                style={{
                  background: FORMATION_BRONZE,
                  border: `1px solid ${FORMATION_CARVE}`,
                  boxShadow: `inset 0 1px 0 ${FORMATION_GOLD_BRIGHT}66`,
                }}
              />
              {/* bronze medallion plate */}
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2,
                  px: 1.8,
                  height: 56,
                  borderRadius: '10px',
                  background: `linear-gradient(180deg, #3a2818 0%, #1a1410 100%)`,
                }}
                style={{
                  boxShadow: `
                    inset 0 1px 0 ${FORMATION_GOLD}55,
                    inset 0 -2px 2px rgba(0,0,0,0.8),
                    inset 0 0 0 1px ${FORMATION_CARVE},
                    inset 0 0 0 2.5px ${FORMATION_BRONZE},
                    inset 0 0 0 3.5px ${FORMATION_CARVE},
                    0 6px 10px rgba(0,0,0,0.7)
                    ${met ? `, 0 0 22px ${FORMATION_GOLD}88` : ''}
                  `,
                  animation: met ? 'formationGlowPulse 2.4s ease-in-out infinite' : undefined,
                }}
              >
                {/* glyph in a circular socket */}
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'url(#formation-stone-disc)',
                    backgroundColor: '#0e0a06',
                    boxShadow: `inset 0 1px 1px rgba(255,210,140,0.18), inset 0 -1px 2px rgba(0,0,0,0.8)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  style={{
                    border: `1px solid ${met ? FORMATION_GOLD : FORMATION_GOLD_DEEP}`,
                  }}
                >
                  <FormationSymbol
                    symbolId={e.glyph.id}
                    size={30}
                    color={met ? FORMATION_GOLD_BRIGHT : '#e0c89a'}
                    strokeWidth={4}
                    energy={met ? 1 : 0}
                  />
                </Box>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '170%',
                    lineHeight: 1,
                    fontWeight: 700,
                    pr: 0.5,
                  }}
                  style={{
                    color: met ? FORMATION_GOLD_BRIGHT : accent,
                    textShadow: met
                      ? `0 0 6px ${FORMATION_GOLD}88, 0 1px 0 ${FORMATION_GOLD_DEEP}`
                      : `0 1px 0 ${FORMATION_CARVE}`,
                  }}
                >
                  {op} {e.requiredPower}
                </Typography>
                {!met && (
                  <Box
                    sx={{
                      position: 'absolute',
                      width: 8,
                      height: 8,
                      top: -3,
                      right: -3,
                      borderRadius: '50%',
                    }}
                    style={{
                      background: FORMATION_VERMILLION,
                      border: `1px solid ${FORMATION_VERMILLION_DEEP}`,
                      boxShadow: `0 0 6px ${FORMATION_VERMILLION}aa`,
                    }}
                  />
                )}
              </Box>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
};
