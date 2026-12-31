import React from 'react';
import { FORMATION_GOLD, FORMATION_GOLD_BRIGHT } from './FormationParchment';
import { getFormationNode } from '../../data/formations/formationNodes';

interface FormationSymbolProps {
  symbolId: string;
  size: number;
  /** Mid-tone of the carved inscription. */
  color: string;
  /** Stroke thickness of the body layer. */
  strokeWidth?: number;
  /** 0..1 normalized qi flowing through. Drives gold inlay brightness + glow. */
  energy?: number;
  /** When false, skip the carved-engrave filter. At small sizes the diffuse
   *  shadow swamps the stroke and the symbol reads as a dark blob. */
  engrave?: boolean;
  /** Additional brightness multiplier applied to the whole symbol render.
   *  Use a value below 1 to dim inactive symbols past what the engrave
   *  filter's cream specular highlights would otherwise allow. */
  brightness?: number;
}

// Pure renderer: looks up the node's `renderer` SVG body from the single
// formation registry and paints it through the carved-engrave + gold-inlay
// filter pipeline. All per-node data (including the SVG) lives on the
// FormationNode itself in formationNodes.tsx.
export const FormationSymbol: React.FC<FormationSymbolProps> = ({
  symbolId,
  size,
  color,
  strokeWidth = 8,
  energy = 0,
  engrave = true,
  brightness = 1,
}) => {
  const node = getFormationNode(symbolId);
  if (!node) return null;
  const body = node.renderer;

  const sw = strokeWidth;
  const e = Math.max(0, Math.min(1, energy));
  const goldOpacity = 0.2 + 0.8 * e;
  const goldGlow1 = 1.5 + 7 * e;
  const goldGlow2 = 4 + 18 * e;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      shapeRendering="geometricPrecision"
      style={{
        overflow: 'visible',
        filter: brightness !== 1 ? `brightness(${brightness})` : undefined,
      }}
    >
      <g
        filter={engrave ? 'url(#formation-symbol-engrave)' : undefined}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {body}
      </g>
      {e > 0.04 && (
        <g
          fill="none"
          stroke={FORMATION_GOLD_BRIGHT}
          strokeWidth={sw * 0.42}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={goldOpacity}
          style={{
            filter: `drop-shadow(0 0 ${goldGlow1}px ${FORMATION_GOLD}) drop-shadow(0 0 ${goldGlow2}px ${FORMATION_GOLD})`,
          }}
        >
          {body}
        </g>
      )}
    </svg>
  );
};
