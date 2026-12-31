import { inlineDimension } from '../../util/inlineStyles';
import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import {
  FORMATION_BRONZE,
  FORMATION_CARVE,
  FORMATION_CARVE_LIGHT,
  FORMATION_GOLD,
  FORMATION_GOLD_BRIGHT,
  FORMATION_GOLD_DEEP,
} from './FormationParchment';
import { FormationSymbol } from './FormationSymbol';
import { FormationNode } from '../../types/formation';

// One win-condition row, augmented with live activation count.
export interface WinConditionEntry {
  glyph: FormationNode;
  minActivated: number;
  activatedCount: number;
  met: boolean;
}

interface FormationMandalaProps {
  cx: number;
  cy: number;
  outerRadius: number;
  innerRadius: number;
  /** Win conditions; rendered into the rim in place of trigrams. */
  entries: WinConditionEntry[];
}

// Slot indices run clockwise from the top: 0=top, 1=top-right, 2=right,
// 3=bottom-right, 4=bottom, 5=bottom-left, 6=left, 7=top-left.
const GOAL_SLOT_ORDER = [0, 1, 2, 3, 4, 5, 6, 7];
const SLOT_COUNT = 8;

export const FormationMandala: React.FC<FormationMandalaProps> = React.memo(
  ({ cx, cy, outerRadius: oR, innerRadius: iR, entries }) => {
    const goalSlots = new Map<number, WinConditionEntry>();
    entries.slice(0, GOAL_SLOT_ORDER.length).forEach((entry, idx) => {
      goalSlots.set(GOAL_SLOT_ORDER[idx], entry);
    });
    const pad = 60;
    const size = oR * 2 + pad * 2;
    const C = size / 2;

    const ringSpacing = (oR - iR) / 4;
    const r1 = oR;
    const r2 = oR - ringSpacing * 0.35;
    const r3 = oR - ringSpacing * 1.2;
    const r4 = oR - ringSpacing * 2.2;
    const r5 = iR + ringSpacing * 0.3;
    const r6 = iR;

    const innerDotRing = useMemo(
      () =>
        Array.from({ length: 36 }, (_, i) => {
          const a = (i * Math.PI) / 18;
          return {
            x: C + r3 * Math.cos(a),
            y: C + r3 * Math.sin(a),
          };
        }),
      [C, r3],
    );

    const spokes = useMemo(
      () =>
        Array.from({ length: 16 }, (_, i) => {
          const a = (i * Math.PI) / 8 - Math.PI / 2;
          return {
            x1: C + r5 * Math.cos(a),
            y1: C + r5 * Math.sin(a),
            x2: C + r4 * Math.cos(a),
            y2: C + r4 * Math.sin(a),
            major: i % 2 === 0,
          };
        }),
      [C, r4, r5],
    );

    const slotR = r2 - ringSpacing * 0.35;
    const discR = ringSpacing * 0.95;

    const slotPositions = useMemo(
      () =>
        Array.from({ length: SLOT_COUNT }, (_, i) => {
          const a = (i * Math.PI) / 4 - Math.PI / 2;
          return {
            x: C + slotR * Math.cos(a),
            y: C + slotR * Math.sin(a),
            // Connector endpoints: from just inside the slot disc inward
            // to just outside the basin rim.
            cx1: C + (slotR - discR) * Math.cos(a),
            cy1: C + (slotR - discR) * Math.sin(a),
            cx2: C + (iR + 10) * Math.cos(a),
            cy2: C + (iR + 10) * Math.sin(a),
          };
        }),
      [C, slotR, discR, iR],
    );

    return (
      <Box
        style={{
          left: cx - C,
          top: cy - C,
          width: inlineDimension(size),
          height: inlineDimension(size),
        }}
        sx={{
          position: "absolute",
          pointerEvents: 'none',
          zIndex: 0
        }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Recessed inner basin: subtle darker disc inside which the grid sits */}
          <circle cx={C} cy={C} r={iR + 8} fill={FORMATION_CARVE} opacity={0.35} />
          <circle cx={C} cy={C} r={iR + 8} fill="none" stroke={FORMATION_CARVE} strokeWidth={1.5} />

          {/* Outer ring: chiseled bronze rim, double line */}
          <circle
            cx={C}
            cy={C}
            r={r1}
            fill="none"
            stroke={FORMATION_CARVE}
            strokeWidth={3.5}
            opacity={0.85}
          />
          <circle
            cx={C}
            cy={C}
            r={r1 - 1.5}
            fill="none"
            stroke={FORMATION_BRONZE}
            strokeWidth={1.5}
            opacity={0.9}
          />
          <circle
            cx={C}
            cy={C}
            r={r1 - 3}
            fill="none"
            stroke={FORMATION_GOLD_BRIGHT}
            strokeWidth={0.5}
            opacity={0.45}
          />
          <circle
            cx={C}
            cy={C}
            r={r2}
            fill="none"
            stroke={FORMATION_GOLD_DEEP}
            strokeWidth={1}
            opacity={0.75}
          />

          {/* Inscription band: dot ring */}
          {innerDotRing.map((d, i) => (
            <circle
              key={i}
              cx={d.x}
              cy={d.y}
              r={i % 9 === 0 ? 2.2 : 1.1}
              fill={i % 9 === 0 ? FORMATION_GOLD : FORMATION_GOLD_DEEP}
              opacity={i % 9 === 0 ? 0.95 : 0.55}
            />
          ))}

          {/* Spoke band: 16 radial chisels between r5 and r4 */}
          {spokes.map((s, i) => (
            <line
              key={i}
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
              stroke={s.major ? FORMATION_GOLD_DEEP : FORMATION_CARVE_LIGHT}
              strokeWidth={s.major ? 1.4 : 0.6}
              opacity={s.major ? 0.85 : 0.55}
              strokeLinecap="round"
            />
          ))}

          {/* Inner ring around the basin */}
          <circle
            cx={C}
            cy={C}
            r={r4}
            fill="none"
            stroke={FORMATION_GOLD_DEEP}
            strokeWidth={0.8}
            opacity={0.65}
          />
          <circle
            cx={C}
            cy={C}
            r={r5}
            fill="none"
            stroke={FORMATION_BRONZE}
            strokeWidth={1.2}
            opacity={0.75}
          />
          <circle
            cx={C}
            cy={C}
            r={r5 - 1}
            fill="none"
            stroke={FORMATION_GOLD_BRIGHT}
            strokeWidth={0.4}
            opacity={0.4}
          />
          <circle
            cx={C}
            cy={C}
            r={r6}
            fill="none"
            stroke={FORMATION_CARVE}
            strokeWidth={1}
            opacity={0.8}
          />

          {/* Radial connector lines from each rim slot toward the centre.
            Inactive slots render as a thick carved line. Active (met) slots
            get a WebGL qi-beam in FormationGrid instead, so nothing renders
            here for them. */}
          {slotPositions.map((s, i) => {
            const goal = goalSlots.get(i);
            const met = goal?.met ?? false;
            if (met) return null;
            return (
              <line
                key={`beam-${i}`}
                x1={s.cx1}
                y1={s.cy1}
                x2={s.cx2}
                y2={s.cy2}
                stroke={FORMATION_CARVE}
                strokeWidth={4}
                opacity={1}
                strokeLinecap="round"
              />
            );
          })}

          {/* Slot medallions: uniform discs at all 8 positions. Goal-filled
            slots show the glyph + count; empty slots stay dark. */}
          {slotPositions.map((s, i) => {
            const goal = goalSlots.get(i);
            if (!goal) {
              return (
                <g key={i} transform={`translate(${s.x}, ${s.y})`}>
                  <circle
                    r={discR}
                    fill="#050402"
                    stroke={FORMATION_CARVE_LIGHT}
                    strokeWidth={1.2}
                    opacity={0.9}
                  />
                  <circle
                    r={discR - 3}
                    fill="none"
                    stroke={FORMATION_CARVE_LIGHT}
                    strokeWidth={0.5}
                    opacity={0.5}
                  />
                  <circle
                    r={discR * 0.85}
                    fill="none"
                    stroke={FORMATION_CARVE_LIGHT}
                    strokeWidth={1.2}
                    opacity={0.5}
                  />
                  <circle r={discR * 0.7} fill={FORMATION_CARVE_LIGHT} opacity={0.3} />
                </g>
              );
            }
            const met = goal.met;
            const accent = met ? FORMATION_GOLD : FORMATION_GOLD_DEEP;
            const symbolR = discR * 0.88;
            return (
              <g key={i} transform={`translate(${s.x}, ${s.y})`}>
                <circle
                  r={discR}
                  fill={FORMATION_CARVE}
                  stroke={accent}
                  strokeWidth={1.6}
                  opacity={0.95}
                />
                <circle
                  r={discR - 3}
                  fill="none"
                  stroke={met ? FORMATION_GOLD_BRIGHT : FORMATION_BRONZE}
                  strokeWidth={0.8}
                  opacity={0.7}
                />
                <g transform={`translate(${-symbolR}, ${-symbolR})`}>
                  <FormationSymbol
                    symbolId={goal.glyph.id}
                    size={symbolR * 2}
                    color={met ? FORMATION_GOLD_BRIGHT : '#6a4a18'}
                    strokeWidth={11}
                    energy={met ? 0.4 : 0}
                    brightness={met ? 1 : 0.35}
                  />
                </g>
              </g>
            );
          })}
        </svg>
      </Box>
    );
  },
);
