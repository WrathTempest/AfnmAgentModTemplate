import { inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { Block } from '@mui/icons-material';
import { FormationNode } from '../../types/formation';
import { NodeArrows } from '../../components/beamGrid/NodeArrows';
import {
  FORMATION_CARVE,
  FORMATION_CARVE_LIGHT,
  FORMATION_GLYPH_POWER,
  FORMATION_GOLD,
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
  FORMATION_VERMILLION,
  FORMATION_VERMILLION_DEEP,
} from './FormationParchment';
import { getNodeRole } from '../../data/formations/formationNodes';
import { FormationSymbol } from './FormationSymbol';
import { FormationPortMarkers } from './FormationPortMarkers';

interface FormationNodeComponentProps {
  node: FormationNode;
  size: number;
  rotation: number;
  renderArrows: boolean;
  activated: boolean;
  lifted: boolean;
  hovered?: boolean;
  /** True for puzzle-supplied pre-placed nodes. */
  locked?: boolean;
  /** Power flowing through this placement (only meaningful when activated). */
  power?: number;
}

const computeEnergy = (activated: boolean, power: number): number => {
  if (!activated) return 0;
  // Floor at 0.4 so activated-without-power still reads as lit; saturate at power 8.
  return Math.max(0.4, Math.min(1, 0.35 + power * 0.1));
};

const CarvedStone: React.FC<{
  node: FormationNode;
  size: number;
  activated: boolean;
  isGlyph: boolean;
  energy: number;
}> = ({ node, size, activated, isGlyph, energy }) => {
  const glyphFill = activated ? FORMATION_GOLD_BRIGHT : isGlyph ? '#6a4a18' : '#5a3e10';
  const accentRing = activated ? FORMATION_GOLD : FORMATION_GOLD_DEEP;
  const innerRing = activated ? FORMATION_GOLD_BRIGHT : FORMATION_CARVE_LIGHT;

  return (
    <>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: 'url(#formation-stone-disc)',
          backgroundColor: '#1a1410',
        }}
        style={{
          boxShadow: `
            inset 0 2px 2px rgba(255,210,140,0.22),
            inset 0 -2px 3px rgba(0,0,0,0.85),
            inset 0 0 0 1.5px ${FORMATION_CARVE},
            0 4px 8px rgba(0,0,0,0.75)
          `,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 1,
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
        style={{
          border: `2px solid ${accentRing}`,
          opacity: activated ? 1 : 0.75,
          boxShadow: activated
            ? `0 0 10px ${FORMATION_GOLD}aa, inset 0 0 8px ${FORMATION_GOLD}66, inset 0 1px 0 ${FORMATION_GOLD_BRIGHT}`
            : `inset 0 1px 0 ${FORMATION_GOLD_BRIGHT}55, inset 0 -1px 1px ${FORMATION_CARVE}, inset 0 0 4px rgba(0,0,0,0.7)`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 6,
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
        style={{
          border: `1px solid ${innerRing}`,
          opacity: activated ? 0.9 : 0.6,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <FormationSymbol
          symbolId={node.id}
          size={size * 0.88}
          color={glyphFill}
          strokeWidth={11}
          energy={energy}
          brightness={activated ? 1 : 0.6}
        />
      </Box>
    </>
  );
};

const PaperTalisman: React.FC<{
  node: FormationNode;
  size: number;
  activated: boolean;
  ghost?: boolean;
  energy: number;
}> = ({ node, size, activated, ghost, energy }) => {
  const inkColor = activated ? FORMATION_GOLD_DEEP : FORMATION_VERMILLION_DEEP;
  const inkAccent = activated ? FORMATION_GOLD : FORMATION_VERMILLION;
  const glyphColor = activated ? FORMATION_GOLD_DEEP : FORMATION_VERMILLION_DEEP;

  return (
    <Box
      sx={{
        position: 'absolute',
      }}
      style={{
        inset: size * 0.08,
        opacity: ghost ? 0.85 : 1,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '4px',
          background: 'radial-gradient(circle at 30% 25%, #ecd7a4 0%, #d4ba80 65%, #a88a52 100%)',
          boxShadow: `
            0 2px 4px rgba(0,0,0,0.7),
            0 1px 0 rgba(255,235,180,0.12) inset,
            0 -2px 4px rgba(0,0,0,0.25) inset
          `,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '4px',
          background:
            'repeating-linear-gradient(90deg, rgba(120,80,30,0.03) 0px, rgba(120,80,30,0.03) 1px, transparent 1px, transparent 3px)',
          opacity: 0.7,
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 1,
          borderRadius: '3px',
          filter: 'url(#formation-ink-displace)',
          opacity: 0.92,
          pointerEvents: 'none',
        }}
        style={{
          border: `2px solid ${inkColor}`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 5,
          borderRadius: '2px',
          filter: 'url(#formation-ink-displace)',
          opacity: 0.55,
          pointerEvents: 'none',
        }}
        style={{
          border: `1px solid ${inkAccent}`,
        }}
      />
      {[
        { top: 4, left: 4 },
        { top: 4, right: 4 },
        { bottom: 4, left: 4 },
        { bottom: 4, right: 4 },
      ].map((p, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: 3,
            height: 3,
            borderRadius: '50%',
            filter: 'url(#formation-ink-bleed)',
            opacity: 0.85,
          }}
          style={{
            ...p,
            background: inkColor,
          }}
        />
      ))}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          style={{
            filter: activated ? undefined : 'url(#formation-ink-displace)',
          }}
        >
          <FormationSymbol
            symbolId={node.id}
            size={size * 0.82}
            color={activated ? FORMATION_GOLD_BRIGHT : glyphColor}
            strokeWidth={11}
            energy={energy}
            brightness={activated ? 1 : 0.6}
          />
        </Box>
      </Box>
    </Box>
  );
};

/**
 * Power readout for a placed node. Rendered outside the node's rotation
 * transform so the number always reads upright, pinned to the visual bottom.
 * Dimmed while the node has only partial qi and has not fully activated.
 */
const PowerLabel: React.FC<{
  size: number;
  power: number;
  activated: boolean;
}> = ({ size, power, activated }) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
      }}
      style={{
        bottom: size * 0.1,
      }}
    >
      <Typography
        sx={{
          fontFamily: 'fancyFont',
          fontWeight: 700,
          textShadow: `0 0 6px black, 0 1px 2px rgba(0,0,0,0.9)`,
          lineHeight: 1,
        }}
        style={{
          color: FORMATION_GLYPH_POWER,
          fontSize: size * 0.4,
          filter: activated ? undefined : 'brightness(0.5)',
        }}
      >
        {power}
      </Typography>
    </Box>
  );
};

export const FormationNodeComponent: React.FC<FormationNodeComponentProps> = React.memo(
  ({ node, size, rotation, renderArrows, activated, lifted, hovered, locked, power = 0 }) => {
    const isGlyph = getNodeRole(node) === 'glyph';
    const energy = computeEnergy(activated, power);
    // Show the qi readout whenever real power has reached a placed glyph/locked
    // node, even before it fully activates. Pool/ghost tiles pass power 0, so
    // they stay clean.
    const showPower = power > 0 && (locked || isGlyph);
    return (
      <Box
        style={{
          width: inlineDimension(size),
          height: inlineDimension(size),
        }}
        sx={{
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            transition: 'transform 0.2s',
          }}
          style={{
            transform: `rotate3d(0, 0, 1, ${rotation * 90}deg)`,
            filter: activated || lifted ? undefined : 'brightness(0.7)',
          }}
        >
          {renderArrows && (
            <NodeArrows
              inputs={node.inputs}
              output={node.output}
              rotation={rotation}
              activated={activated}
              lifted={lifted}
              hovered={hovered}
            />
          )}
          {locked ? (
            <PaperTalisman
              node={node}
              size={size}
              activated={activated}
              ghost={lifted}
              energy={energy}
            />
          ) : (
            <CarvedStone
              node={node}
              size={size}
              activated={activated}
              isGlyph={isGlyph}
              energy={energy}
            />
          )}
          <FormationPortMarkers node={node} size={size} activated={activated} />
          {!activated && !lifted && (
            <Block
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                color: 'red',
                opacity: 0.6,
                pointerEvents: 'none',
              }}
            />
          )}
        </Box>
        {showPower && <PowerLabel size={size} power={power} activated={activated} />}
      </Box>
    );
  },
);
