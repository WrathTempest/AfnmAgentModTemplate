import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { CheckCircleOutlined, CancelOutlined } from '@mui/icons-material';
import { motion } from 'motion/react';
import { glow } from './pillarDialogTheme';

/** A small rotated diamond bullet with a coloured glow. */
export const DiamondBullet: React.FC<{ color: string }> = ({ color }) => {
  const p = useTheme().palette.pillar;
  return (
    <Box
      sx={{
        width: 7,
        height: 7,
        flexShrink: 0,
        transform: 'rotate(45deg)',
        alignSelf: 'center',
      }}
      style={{
        backgroundColor: color,
        boxShadow: glow(color, p.glowAlpha),
      }}
    />
  );
};

/** The dotted leader line that fills the gap between a label and its value. */
export const DottedLeader: React.FC = () => {
  const p = useTheme().palette.pillar;
  return (
    <Box
      sx={{
        flexGrow: 1,
        mb: '5px',
      }}
      style={{
        borderBottom: `1px dotted ${p.leaderLine}`,
      }}
    />
  );
};

/** A single inscribed line: bullet, label, dotted leader, value. */
export const LedgerRow: React.FC<{
  label: string;
  value: number | string;
  color: string;
  signed?: boolean;
}> = ({ label, value, color, signed }) => {
  const p = useTheme().palette.pillar;
  const display = signed && typeof value === 'number' && value > 0 ? `+${value}` : `${value}`;
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "baseline",
        gap: 1
      }}>
      <DiamondBullet color={color} />
      <Typography
        style={{
          color: p.parchment,
        }}
        sx={{
          fontSize: "95%",
          opacity: 0.85,
          whiteSpace: 'nowrap'
        }}>
        {label}
      </Typography>
      <DottedLeader />
      <Typography
        style={{
          color: color,
          textShadow: glow(color, p.glowAlpha),
        }}
        sx={{
          fontSize: "105%",
          fontWeight: 700,
          whiteSpace: 'nowrap'
        }}>
        {display}
      </Typography>
    </Box>
  );
};

/** An inscribed requirement line: glowing diamond, label, dotted leader, have/need count,
 *  and a verdict icon (jade tick when satisfied, crimson cross otherwise). */
export const RequirementRow: React.FC<{
  label: string;
  available: number;
  required: number;
  hasEnough: boolean;
}> = ({ label, available, required, hasEnough }) => {
  const p = useTheme().palette.pillar;
  const color = hasEnough ? p.jade : p.crimson;
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "baseline",
        gap: 1
      }}>
      <DiamondBullet color={color} />
      <Typography
        style={{
          color: p.parchment,
        }}
        sx={{
          fontSize: "95%",
          opacity: 0.85,
          whiteSpace: 'nowrap'
        }}>
        {label}
      </Typography>
      <DottedLeader />
      <Typography
        style={{
          color: color,
          textShadow: glow(color, p.glowAlpha),
        }}
        sx={{
          fontSize: "105%",
          fontWeight: 700,
          whiteSpace: 'nowrap'
        }}>
        {available} / {required}
      </Typography>
      {hasEnough ? (
        <CheckCircleOutlined
          sx={{
            fontSize: '1.05rem',
            alignSelf: 'center',
          }}
          style={{
            color: p.jade,
            filter: `drop-shadow(${glow(p.jade, p.glowAlpha)})`,
          }}
        />
      ) : (
        <CancelOutlined
          sx={{
            fontSize: '1.05rem',
            alignSelf: 'center',
          }}
          style={{
            color: p.crimson,
            filter: `drop-shadow(${glow(p.crimson, p.glowAlpha)})`,
          }}
        />
      )}
    </Box>
  );
};

export const GroupLabel: React.FC<{
  children: React.ReactNode;
  color: string;
}> = ({ children, color }) => (
  <Typography
    style={{
      color: color,
    }}
    sx={{
      fontSize: "72%",
      fontWeight: 700,
      opacity: 0.75,
      letterSpacing: '0.18em',
      textTransform: 'uppercase',
      mb: 0.5
    }}>
    {children}
  </Typography>
);

export const Panel: React.FC<{
  title: string;
  delay: number;
  children: React.ReactNode;
}> = ({ title, delay, children }) => {
  const p = useTheme().palette.pillar;
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      sx={{
        position: 'relative',
        p: 1,
        borderRadius: '6px',
        overflow: 'hidden',
      }}
    >
      <Box sx={{
        position: "relative"
      }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25
          }}>
          <Box
            sx={{
              flexGrow: 1,
              height: '1px',
            }}
            style={{
              background: `linear-gradient(90deg, transparent, ${p.gold}88)`,
            }}
          />
          <Typography
            style={{
              color: p.gold,
              textShadow: glow(p.gold, p.glowAlpha),
            }}
            sx={{
              fontFamily: "fancyFont",
              fontSize: "150%",
              whiteSpace: 'nowrap',
              letterSpacing: '0.04em'
            }}>
            {title}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
              height: '1px',
            }}
            style={{
              background: `linear-gradient(90deg, ${p.gold}88, transparent)`,
            }}
          />
        </Box>
        {children}
      </Box>
    </Box>
  );
};
