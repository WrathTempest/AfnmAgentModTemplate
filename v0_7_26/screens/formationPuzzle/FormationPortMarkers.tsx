import React from 'react';
import { Box } from '@mui/material';
import { FormationNode } from '../../types/formation';
import {
  FORMATION_CARVE,
  FORMATION_GOLD,
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
} from './FormationParchment';

const FORMATION_JADE = '#5cbf9a';
const FORMATION_JADE_DEEP = '#1f5a45';
const FORMATION_JADE_BRIGHT = '#9be0c1';
const FORMATION_JADE_ANY = '#975cbf';
const FORMATION_CUSTOM = '#ff7b00';

interface FormationPortMarkersProps {
  node: FormationNode;
  size: number;
  activated: boolean;
}

type Dir = 'top' | 'right' | 'bottom' | 'left';

interface Marker {
  dir: Dir;
  kind: 'input' | 'output';
}

const dirToRotation: Record<Dir, number> = {
  top: 0,
  right: 90,
  bottom: 180,
  left: 270,
};

// One marker draws an oriented chevron sitting just inside the rim of the
// node, then the parent positions/rotates it to the correct edge. Inputs
// point inward (a vermillion notch), outputs point outward (a gold spur).
const MarkerGlyph: React.FC<{
  kind: 'input' | 'output';
  size: number;
  activated: boolean;
  anySuffices: boolean;
  sides: boolean;
}> = ({ kind, size, activated, anySuffices, sides }) => {
  const w = size * 0.22;
  const h = size * 0.16;

  if (kind === 'input') {
    // Inward-pointing chevron (recessed jade groove).
    const fill = anySuffices
      ? FORMATION_JADE_ANY
      : sides
        ? FORMATION_CUSTOM
        : activated
          ? FORMATION_JADE
          : FORMATION_JADE_DEEP;
    const stroke = FORMATION_CARVE;
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 22 16"
        style={{
          display: 'block',
        }}
      >
        <path
          d="M 0 0 L 22 0 L 11 14 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        <path
          d="M 3 1.5 L 19 1.5"
          stroke={activated ? FORMATION_JADE_BRIGHT : '#3a7a60'}
          strokeWidth={1}
          strokeLinecap="round"
          opacity={0.8}
        />
      </svg>
    );
  }

  // Output: outward-pointing chevron (raised spur).
  const fill = activated ? FORMATION_GOLD_BRIGHT : FORMATION_GOLD;
  const stroke = FORMATION_GOLD_DEEP;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 22 16"
      style={{
        display: 'block',
      }}
    >
      {/* Outward spur */}
      <path
        d="M 0 14 L 22 14 L 11 0 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      {/* Bright crest line */}
      <path
        d="M 5 11 L 11 3 L 17 11"
        stroke={activated ? '#fff4c4' : FORMATION_GOLD_BRIGHT}
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity={0.9}
      />
    </svg>
  );
};

export const FormationPortMarkers: React.FC<FormationPortMarkersProps> = ({
  node,
  size,
  activated,
}) => {
  const markers: Marker[] = [];
  const dirs: Dir[] = ['top', 'right', 'bottom', 'left'];
  for (const dir of dirs) {
    if (node.inputs?.[dir]) markers.push({ dir, kind: 'input' });
    else if (node.output && node.output[dir] !== 0) markers.push({ dir, kind: 'output' });
  }
  if (markers.length === 0) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      {markers.map(({ dir, kind }) => {
        const rot = dirToRotation[dir];
        // Inputs nestle just inside the rim (notch carved INTO the body).
        // Outputs sit on the very edge so the spur tip pokes out.
        const offset = kind === 'input' ? size * 0.04 : -size * 0.02;
        return (
          <Box
            key={`${dir}-${kind}`}
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 0,
              height: 0,
            }}
            style={{
              transform: `translate(-50%, -50%) rotate(${rot}deg) translateY(${-size / 2 + offset}px)`,
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: 0,
                transform: 'translateX(-50%)',
              }}
              style={{
                filter: activated
                  ? `drop-shadow(0 0 4px ${kind === 'input' ? FORMATION_JADE : FORMATION_GOLD}aa)`
                  : 'drop-shadow(0 1px 1px rgba(0,0,0,0.7))',
              }}
            >
              <MarkerGlyph
                kind={kind}
                size={size}
                activated={activated}
                anySuffices={node.anyInputSuffices == true}
                sides={node.custom ?? false}
              />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};
