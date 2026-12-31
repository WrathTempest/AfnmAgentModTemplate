/**
 * Utility for creating consistent golden crosshatch patterns across the application
 */

export interface CrosshatchConfig {
  /** Step sizes for the crosshatch pattern [start, end, start2, end2] */
  steps?: [number, number, number, number];
  /** Opacity values for the crosshatch lines [primary, secondary] */
  opacity?: [number, number];
  /** Whether to include a conic gradient overlay */
  conicGradient?: boolean;
}

type CrosshatchPreset = {
  steps: [number, number, number, number];
  opacity: [number, number];
  conicGradient?: boolean;
};

export const CROSSHATCH_PRESETS: Record<string, CrosshatchPreset> = {
  /** Used in GameButton components */
  button: {
    steps: [4, 5, 9, 10],
    opacity: [0.35, 0.25],
  },
  /** Used in GameIconButton components */
  iconButton: {
    steps: [3, 4, 7, 8],
    opacity: [0.15, 0.15],
  },
  /** Used in large circular elements like HouseScreen main circle */
  largeCircle: {
    steps: [8, 10, 18, 20],
    opacity: [0.15, 0.1],
    conicGradient: true,
  },
  /** Used in small boxes and containers */
  smallBox: {
    steps: [4, 5, 9, 10],
    opacity: [0.2, 0.15],
  },
  /** Custom pattern for cultivation chamber screens */
  cultivationIcon: {
    steps: [3, 4, 7, 8],
    opacity: [0.25, 0.2],
  },
  /** Gray pattern for calendar/month components (3px/4px/7px/8px with 0.15/0.12) */
  grayIcon: {
    steps: [3, 4, 7, 8],
    opacity: [0.15, 0.12],
  },
  /** Gray pattern for quest components (3px/4px/7px/8px with 0.08/0.06) */
  grayIconSubtle: {
    steps: [3, 4, 7, 8],
    opacity: [0.08, 0.06],
  },
  /** Gray pattern for calendar backgrounds (6px/8px/14px/16px with 0.15/0.12) */
  grayCalendar: {
    steps: [6, 8, 14, 16],
    opacity: [0.15, 0.12],
  },
  /** Subtle gray pattern for calendar backgrounds (6px/8px/14px/16px with 0.12/0.08) */
  grayCalendarSubtle: {
    steps: [6, 8, 14, 16],
    opacity: [0.12, 0.08],
  },
  /** Main menu button pattern (4px/5px/9px/10px with 0.25/0.15) */
  menuButton: {
    steps: [4, 5, 9, 10],
    opacity: [0.25, 0.15],
  },
  /** Black overlay pattern for calendar backgrounds (8px/10px/18px/20px with 0.08/0.04) */
  blackOverlay: {
    steps: [8, 10, 18, 20],
    opacity: [0.08, 0.04],
  },
};

/**
 * Creates a golden crosshatch background pattern
 */
export function createGoldenCrosshatch(config: CrosshatchConfig & { color?: string } = {}): string {
  const {
    steps = [4, 5, 9, 10],
    opacity = [0.35, 0.25],
    conicGradient = false,
    color = '212, 175, 55', // Default golden color as RGB values
  } = config;

  const [start1, end1, start2, end2] = steps;
  const [opacity1, opacity2] = opacity;

  const gradients = [
    `repeating-linear-gradient(
      45deg,
      transparent 0px,
      transparent ${start1}px,
      rgba(${color}, ${opacity1}) ${start1}px,
      rgba(${color}, ${opacity1}) ${end1}px,
      transparent ${end1}px,
      transparent ${start2}px,
      rgba(${color}, ${opacity2}) ${start2}px,
      rgba(${color}, ${opacity2}) ${end2}px
    )`,
    `repeating-linear-gradient(
      -45deg,
      transparent 0px,
      transparent ${start1}px,
      rgba(${color}, ${opacity1}) ${start1}px,
      rgba(${color}, ${opacity1}) ${end1}px,
      transparent ${end1}px,
      transparent ${start2}px,
      rgba(${color}, ${opacity2}) ${start2}px,
      rgba(${color}, ${opacity2}) ${end2}px
    )`,
  ];

  if (conicGradient) {
    gradients.push(`repeating-conic-gradient(
      from 0deg at center,
      transparent 0deg,
      transparent 30deg,
      rgba(${color}, 0.05) 30deg,
      rgba(${color}, 0.05) 35deg,
      transparent 35deg,
      transparent 65deg
    )`);
  }

  return gradients.join(', ');
}

/**
 * Creates a crosshatch pattern for breakthrough slots with conditional coloring
 */
export function createBreakthroughSlotCrosshatch(
  itemColor: string | null,
  fallbackOpacity: number = 0.2,
): string {
  const color = itemColor || '212, 175, 55';
  return createGoldenCrosshatch({
    steps: [3, 4, 7, 8],
    opacity: [fallbackOpacity, fallbackOpacity],
    color,
  });
}

/**
 * Creates a gray crosshatch pattern using a preset with custom colors
 */
export function createGrayCrosshatchPreset(
  preset: keyof typeof CROSSHATCH_PRESETS,
  colorPrimary: string = '60, 60, 60',
  colorSecondary: string = '80, 80, 80',
): string {
  const config = CROSSHATCH_PRESETS[preset];
  const [start1, end1, start2, end2] = config.steps;
  const [opacity1, opacity2] = config.opacity;

  return [
    `repeating-linear-gradient(
      45deg,
      transparent 0px,
      transparent ${start1}px,
      rgba(${colorPrimary}, ${opacity1}) ${start1}px,
      rgba(${colorPrimary}, ${opacity1}) ${end1}px,
      transparent ${end1}px,
      transparent ${start2}px,
      rgba(${colorSecondary}, ${opacity2}) ${start2}px,
      rgba(${colorSecondary}, ${opacity2}) ${end2}px
    )`,
    `repeating-linear-gradient(
      -45deg,
      transparent 0px,
      transparent ${start1}px,
      rgba(${colorPrimary}, ${opacity1}) ${start1}px,
      rgba(${colorPrimary}, ${opacity1}) ${end1}px,
      transparent ${end1}px,
      transparent ${start2}px,
      rgba(${colorSecondary}, ${opacity2}) ${start2}px,
      rgba(${colorSecondary}, ${opacity2}) ${end2}px
    )`,
  ].join(', ');
}

/**
 * Creates a green crosshatch pattern using a preset
 */
export function createGreenCrosshatchPreset(
  preset: keyof typeof CROSSHATCH_PRESETS,
  colorPrimary: string = '40, 80, 40',
  colorSecondary: string = '60, 100, 60',
): string {
  return createGrayCrosshatchPreset(preset, colorPrimary, colorSecondary);
}

/**
 * Creates a red crosshatch pattern using a preset
 */
export function createRedCrosshatchPreset(
  preset: keyof typeof CROSSHATCH_PRESETS,
  colorPrimary: string = '80, 40, 40',
  colorSecondary: string = '100, 60, 60',
): string {
  return createGrayCrosshatchPreset(preset, colorPrimary, colorSecondary);
}

/**
 * Creates a black crosshatch pattern (for overlays)
 */
export function createBlackCrosshatchPreset(
  preset: keyof typeof CROSSHATCH_PRESETS = 'blackOverlay',
): string {
  return createGoldenCrosshatch({
    ...CROSSHATCH_PRESETS[preset],
    color: '0, 0, 0',
  });
}

/**
 * Creates a relationship-based crosshatch pattern (for LocationNode)
 * Uses hex colors with opacity suffixes like #FF000055
 */
export function createRelationshipCrosshatch(relationshipColorHex: string): string {
  const [start1, end1, start2, end2] = [3, 4, 7, 8];

  return [
    `repeating-linear-gradient(
      45deg,
      transparent 0px,
      transparent ${start1}px,
      ${relationshipColorHex}85 ${start1}px,
      ${relationshipColorHex}85 ${end1}px,
      transparent ${end1}px,
      transparent ${start2}px,
      ${relationshipColorHex}70 ${start2}px,
      ${relationshipColorHex}70 ${end2}px
    )`,
    `repeating-linear-gradient(
      -45deg,
      transparent 0px,
      transparent ${start1}px,
      ${relationshipColorHex}85 ${start1}px,
      ${relationshipColorHex}85 ${end1}px,
      transparent ${end1}px,
      transparent ${start2}px,
      ${relationshipColorHex}70 ${start2}px,
      ${relationshipColorHex}70 ${end2}px
    )`,
  ].join(', ');
}

/**
 * Creates a golden crosshatch background using a preset configuration
 */
export function createGoldenCrosshatchPreset(preset: keyof typeof CROSSHATCH_PRESETS): string {
  return createGoldenCrosshatch(CROSSHATCH_PRESETS[preset]);
}

/**
 * Common mask patterns used with crosshatch backgrounds
 */
export const CROSSHATCH_MASKS = {
  /** Rectangular mask with transparent edges */
  rectangle: `
    linear-gradient(90deg,
      black 0%,
      transparent 15%,
      transparent 85%,
      black 100%
    ),
    linear-gradient(180deg,
      black 0%,
      transparent 25%,
      transparent 75%,
      black 100%
    )
  `,
  /** Circular mask with transparent center */
  circle: `
    radial-gradient(
      ellipse at center,
      transparent 0%,
      transparent 30%,
      black 70%,
      black 100%
    )
  `,
  /** Large circle mask with graduated transparency */
  largeCircle: `
    radial-gradient(
      circle at center,
      transparent 0%,
      transparent 35%,
      rgba(0,0,0,0.1) 45%,
      rgba(0,0,0,0.3) 60%,
      rgba(0,0,0,0.7) 75%,
      black 85%,
      transparent 95%,
      transparent 100%
    )
  `,
  /** Right side mask for partial coverage */
  rightSide: `
    linear-gradient(90deg,
      transparent 0%,
      transparent 40%,
      black 100%
    )
  `,
};

/**
 * Helper to create crosshatch pseudo-element styles
 */
export function createCrosshatchPseudoElement(
  config: CrosshatchConfig & {
    mask?: keyof typeof CROSSHATCH_MASKS | string;
    borderRadius?: string;
    inset?: string;
    color?: string;
  } = {},
) {
  const { mask = 'rectangle', borderRadius = '4px', inset = '0', ...crosshatchConfig } = config;

  const maskValue =
    typeof mask === 'string' && mask in CROSSHATCH_MASKS
      ? CROSSHATCH_MASKS[mask as keyof typeof CROSSHATCH_MASKS]
      : mask;

  return {
    content: '""',
    position: 'absolute' as 'absolute',
    top: inset,
    left: inset,
    right: inset,
    bottom: inset,
    background: createGoldenCrosshatch(crosshatchConfig),
    mask: maskValue,
    WebkitMask: maskValue,
    ...(mask === 'rectangle'
      ? {
          maskComposite: 'intersect' as 'intersect',
          WebkitMaskComposite: 'source-in' as 'source-in',
        }
      : {}),
    borderRadius,
    pointerEvents: 'none' as 'none',
  };
}
