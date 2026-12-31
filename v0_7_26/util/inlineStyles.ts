import type { CSSProperties } from 'react';

/** Match MUI's dimension shorthand when moving a numeric system prop inline. */
export function inlineDimension(
  value: number | string | null | undefined,
): number | string | undefined {
  if (typeof value === 'number' && value !== 0 && value <= 1) {
    return `${value * 100}%`;
  }
  return value ?? undefined;
}

export type CSSVariableStyle = CSSProperties & Record<`--${string}`, string | number | undefined>;

/** Contextual typing for inline CSS variables without assertions or casts. */
export function cssVariableStyle(style: CSSVariableStyle): CSSVariableStyle {
  return style;
}

export function inlineCssLength(value: number | string | null | undefined): string | undefined {
  return typeof value === 'number' ? `${value}px` : (value ?? undefined);
}
