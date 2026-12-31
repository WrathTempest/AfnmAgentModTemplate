import React from 'react';
import { CORNER_SIZE } from './bracketConstants';

/** A small antique-gold filigree that hugs one corner of a panel (mirrored per corner). */
export const PanelCorner: React.FC<{ style: React.CSSProperties; size?: number }> = ({
  style,
  size = CORNER_SIZE,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    style={{ position: 'absolute', pointerEvents: 'none', ...style }}
  >
    <g fill="none" stroke="#c8a552" strokeWidth={2.4} strokeLinecap="round">
      <path d="M5 31 Q5 5 31 5" />
      <path d="M31 5 q7 -2 8.5 4.5" />
      <path d="M5 31 q-2 7 4.5 8.5" />
      <path d="M14 31 Q14 14 31 14" strokeWidth={1.8} opacity={0.55} />
    </g>
    <circle cx="31" cy="5" r="2" fill="#e6c877" />
    <circle cx="5" cy="31" r="2" fill="#e6c877" />
  </svg>
);
