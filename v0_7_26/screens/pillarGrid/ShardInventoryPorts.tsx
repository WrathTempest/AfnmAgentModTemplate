import React from 'react';
import { PillarShardItem } from '../../types';
import { t } from '../../util/translation';

type Direction = 'top' | 'right' | 'bottom' | 'left';

const ports: { direction: Direction; x: number; y: number; angle: number }[] = [
  { direction: 'top', x: 37.5, y: 12, angle: 0 },
  { direction: 'right', x: 61, y: 37.5, angle: 90 },
  { direction: 'bottom', x: 37.5, y: 63, angle: 180 },
  { direction: 'left', x: 14, y: 37.5, angle: 270 },
];

/** Compact, non-interactive ports in the shard's default placement orientation. */
export const ShardInventoryPorts: React.FC<{ shard: PillarShardItem }> = ({ shard }) => (
  <svg
    viewBox="0 0 75 75"
    aria-hidden="true"
    style={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 9,
    }}
  >
    {ports.map(({ direction, x, y, angle }) => {
      const input = shard.inputs?.[direction] ?? 0;
      const output = shard.output?.[direction] ?? 0;
      const values: { kind: 'input' | 'output'; label: string; color: string }[] = [];
      if (input !== 0) {
        values.push({ kind: 'input', label: input > 0 ? String(input) : '', color: '#ff80ed' });
      }
      if (output !== 0 && shard.output) {
        const mode = shard.output.mode;
        const label =
          mode === 'multiply'
            ? t('x{value}', { value: output })
            : mode === 'add' && output > 0
              ? t('+{value}', { value: output })
              : String(output);
        values.push({ kind: 'output', label, color: '#7fffff' });
      }
      return values.map(({ kind, label, color }, index) => (
        <g
          key={`${direction}-${kind}`}
          transform={`translate(${x}, ${y + (index - (values.length - 1) / 2) * 14})`}
        >
          <rect
            x={-12}
            y={-7}
            width={24}
            height={14}
            rx={3}
            fill="#090b12"
            fillOpacity={0.9}
            stroke={color}
            strokeOpacity={0.65}
            strokeWidth={0.75}
          />
          <path
            d="M 0 4 L 0 -4 M -3 -1 L 0 -4 L 3 -1"
            transform={`translate(-7, 0) rotate(${angle + (kind === 'input' ? 180 : 0)})`}
            fill="none"
            stroke={color}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={3}
            y={0.5}
            dominantBaseline="middle"
            textAnchor="middle"
            fill={color}
            fontFamily="sans-serif"
            fontWeight={700}
            fontSize={10}
            textLength={label.length > 2 ? 15 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {label}
          </text>
        </g>
      ));
    })}
  </svg>
);
